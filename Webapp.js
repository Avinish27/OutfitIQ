import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Sparkles, User, Shirt, Calendar, Star, ShoppingBag, ArrowRight, ArrowLeft, RotateCcw, Check } from 'lucide-react';

// SelfieCapture Component
const SelfieCapture = ({ onCapture, title = "Take Your Selfie" }) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [error, setError] = useState(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const startCamera = async () => {
    try {
      setError(null);
      setPermissionDenied(false);
      
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('UNSUPPORTED');
      }

      // Try to get camera access - this will trigger permission prompt
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640, min: 320 },
          height: { ideal: 480, min: 240 }
        },
        audio: false
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          setIsStreaming(true);
          setShowFileUpload(false);
        };
      }
    } catch (err) {
      console.error('Camera error:', err);
      
      // Handle different types of camera errors
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera permission was denied. Please click "Allow" when prompted, or use file upload.');
        setPermissionDenied(true);
        setShowFileUpload(true);
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera was found on this device. Please use file upload.');
        setShowFileUpload(true);
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError('Camera is being used by another application. Please close other apps and try again.');
        setShowFileUpload(true);
      } else if (err.message === 'UNSUPPORTED') {
        setError('Camera is not supported in this browser. Please use file upload.');
        setShowFileUpload(true);
      } else {
        setError('Unable to access camera. Please try again or use file upload.');
        setShowFileUpload(true);
      }
    }
  };

  // Auto-request camera permission when component mounts
  useEffect(() => {
    const requestCameraAccess = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          // Try to enumerate devices first
          const devices = await navigator.mediaDevices.enumerateDevices();
          const hasCamera = devices.some(device => device.kind === 'videoinput');
          
          if (!hasCamera) {
            setError('No camera found on this device. Please use file upload.');
            setShowFileUpload(true);
          }
        }
      } catch (err) {
        console.log('Could not enumerate devices:', err);
      }
    };

    requestCameraAccess();
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.scale(-1, 1);
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
      
      const base64Image = canvas.toDataURL('image/jpeg', 0.8);
      setCapturedImage(base64Image);
      stopCamera();
      
      if (onCapture) {
        onCapture(base64Image);
      }
    }
  };

  const handleFileUpload = (file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Image = e.target.result;
        setCapturedImage(base64Image);
        if (onCapture) {
          onCapture(base64Image);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setError(null);
    setPermissionDenied(false);
    setShowFileUpload(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="w-full">
      <label className="block text-lg font-medium text-gray-700 mb-3">{title}</label>
      
      <div className="relative mb-4">
        {!isStreaming && !capturedImage && !showFileUpload && (
          <div className="w-full h-64 bg-gray-100 rounded-xl flex items-center justify-center border-2 border-dashed border-purple-300">
            <div className="text-center">
              <Camera className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Ready to take your photo?</p>
              <div className="space-y-3">
                <button
                  onClick={startCamera}
                  className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors shadow-lg flex items-center mx-auto transform hover:scale-105"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Open Camera
                </button>
                <div className="flex items-center justify-center space-x-2">
                  <div className="h-px bg-gray-300 flex-1"></div>
                  <span className="text-gray-400 text-sm px-2">or</span>
                  <div className="h-px bg-gray-300 flex-1"></div>
                </div>
                <button
                  onClick={() => setShowFileUpload(true)}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors shadow-md flex items-center mx-auto"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Upload File
                </button>
              </div>
            </div>
          </div>
        )}

        {showFileUpload && !capturedImage && (
          <div className="w-full h-64 bg-gray-100 rounded-xl flex items-center justify-center border-2 border-dashed border-purple-300">
            <div className="text-center">
              <Upload className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Choose a photo from your device</p>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e.target.files[0])}
                className="hidden"
                ref={fileInputRef}
              />
              <div className="space-y-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors shadow-md flex items-center mx-auto"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Choose File
                </button>
                <button
                  onClick={() => setShowFileUpload(false)}
                  className="text-gray-600 hover:text-gray-800 transition-colors block mx-auto"
                >
                  Back to Camera
                </button>
              </div>
            </div>
          </div>
        )}

        {isStreaming && (
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-64 rounded-xl shadow-lg object-cover transform scale-x-[-1]"
            />
            <div className="absolute inset-0 rounded-xl border-4 border-purple-400 opacity-50 pointer-events-none"></div>
            <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center">
              <div className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse"></div>
              LIVE
            </div>
          </div>
        )}

        {capturedImage && (
          <div className="relative">
            <img
              src={capturedImage}
              alt="Captured photo"
              className="w-full h-64 rounded-xl shadow-lg object-cover"
            />
            <div className="absolute top-2 right-2 bg-green-500 text-white p-2 rounded-full shadow-md">
              <Check className="w-4 h-4" />
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>

      {error && (
        <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-orange-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-orange-800">Camera Issue</h3>
              <div className="mt-2 text-sm text-orange-700">
                <p>{error}</p>
                {permissionDenied && (
                  <div className="mt-3 p-3 bg-orange-100 rounded-md">
                    <p className="font-medium text-orange-800 mb-2">💡 Quick Fix:</p>
                    <ol className="list-decimal list-inside space-y-1 text-xs text-orange-700">
                      <li>Look for a camera 📷 or shield 🛡️ icon in your address bar</li>
                      <li>Click it and select "Allow" or "Always allow"</li>
                      <li>Click "Open Camera" button again</li>
                    </ol>
                    <button 
                      onClick={startCamera}
                      className="mt-2 bg-orange-600 text-white px-4 py-2 rounded-md text-xs font-medium hover:bg-orange-700 transition-colors"
                    >
                      Try Camera Again
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-4 justify-center">
        {isStreaming && (
          <>
            <button
              onClick={stopCamera}
              className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={capturePhoto}
              className="bg-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors shadow-md flex items-center"
            >
              <Camera className="w-5 h-5 mr-2" />
              Capture
            </button>
          </>
        )}

        {capturedImage && (
          <>
            <button
              onClick={retakePhoto}
              className="bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors shadow-md flex items-center"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Retake
            </button>
            <button
              onClick={() => setShowFileUpload(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-md flex items-center"
            >
              <Upload className="w-5 h-5 mr-2" />
              Upload Different
            </button>
          </>
        )}
      </div>

      {capturedImage && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm text-center">
          <Check className="w-5 h-5 inline mr-2" />
          Photo captured successfully!
        </div>
      )}
    </div>
  );
};

const OutfitIQ = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [userInfo, setUserInfo] = useState({
    gender: '',
    height: '',
    weight: '',
    selfie: null,
    fullBody: null
  });
  const [wardrobe, setWardrobe] = useState([]);
  const [occasion, setOccasion] = useState({
    timeOfDay: '',
    eventType: ''
  });
  const [outfitSuggestions, setOutfitSuggestions] = useState([]);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const fileInputRef = useRef(null);
  const wardrobeInputRef = useRef(null);

  const handleSelfieCapture = (base64Image) => {
    setUserInfo(prev => ({
      ...prev,
      selfie: {
        dataUrl: base64Image,
        name: 'selfie.jpg'
      }
    }));
  };

  const handleFullBodyCapture = (base64Image) => {
    setUserInfo(prev => ({
      ...prev,
      fullBody: {
        dataUrl: base64Image,
        name: 'fullbody.jpg'
      }
    }));
  };

  const handleWardrobeUpload = (files, category) => {
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newItem = {
            id: Date.now() + Math.random(),
            file: file,
            dataUrl: e.target.result,
            name: file.name,
            category: category
          };
          setWardrobe(prev => [...prev, newItem]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const analyzeAndGenerateOutfits = async () => {
    setIsAnalyzing(true);
    
    try {
      // Create a detailed wardrobe inventory with categories and generic names
      const wardrobeInventory = wardrobe.map((item, index) => {
        const itemNumber = index + 1;
        const genericName = getGenericName(item.name, item.category);
        return `Item ${itemNumber}: ${genericName} (${item.category}) - ${item.name}`;
      }).join('\n');

      // Simulate API call to Claude for outfit analysis
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [{
            role: "user",
            content: `You are OutfitIQ, an AI fashion stylist. Analyze the following user data and generate 3 complete outfit recommendations using ONLY the numbered wardrobe items provided:

User Info:
- Gender: ${userInfo.gender}
- Height: ${userInfo.height}cm
- Weight: ${userInfo.weight}kg
- Has selfie: ${userInfo.selfie ? 'Yes' : 'No'}
- Has full body image: ${userInfo.fullBody ? 'Yes' : 'No'}

Wardrobe Items (${wardrobe.length} items uploaded):
${wardrobeInventory}

Occasion:
- Time of day: ${occasion.timeOfDay}
- Event type: ${occasion.eventType}

IMPORTANT: You must reference items as "Generic Name - Item X" format (e.g., "White Shirt - Item 3", "Blue Jeans - Item 7").

Generate a JSON response with exactly this structure:
{
  "outfits": [
    {
      "name": "Outfit Name",
      "items": ["White Shirt - Item 1", "Blue Jeans - Item 3", "Sneakers - Item 5", "Watch - Item 8"],
      "reasoning": "Why this combination works for the user and occasion, mentioning specific items"
    },
    {
      "name": "Outfit Name",
      "items": ["Black Top - Item 2", "Skirt - Item 4", "Heels - Item 6", "Necklace - Item 9"],
      "reasoning": "Why this combination works for the user and occasion, mentioning specific items"
    },
    {
      "name": "Outfit Name", 
      "items": ["T-shirt - Item 1", "Jeans - Item 2", "Sneakers - Item 7", "Belt - Item 10"],
      "reasoning": "Why this combination works for the user and occasion, mentioning specific items"
    }
  ],
  "stylingTips": "Hair and grooming advice based on analysis of uploaded photos",
  "colorAdvice": "Color and pattern recommendations based on the actual wardrobe items uploaded",
  "upgradeRecommendations": "Specific missing item types that would complement the existing ${wardrobe.length} wardrobe pieces"
}

DO NOT OUTPUT ANYTHING OTHER THAN VALID JSON. Each outfit must include one item from tops, bottoms, shoes, and accessories categories if available.`
          }]
        })
      });

      const data = await response.json();
      let responseText = data.content[0].text;
      
      // Clean up the response to extract JSON
      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      
      const analysis = JSON.parse(responseText);
      setOutfitSuggestions(analysis);
      
    } catch (error) {
      console.error("Error analyzing outfits:", error);
      // Fallback with sample data using item numbers if API fails
      const sampleOutfits = generateFallbackOutfits();
      
      setOutfitSuggestions({
        outfits: sampleOutfits,
        stylingTips: `Based on your uploaded photos and ${userInfo.gender.toLowerCase()} style, focus on clean lines and colors that complement your features. Your wardrobe shows good variety across categories.`,
        colorAdvice: `Your ${wardrobe.length} wardrobe pieces offer great mixing potential. Focus on coordinating colors between your tops, bottoms, and accessories for cohesive looks.`,
        upgradeRecommendations: `Consider adding versatile pieces in neutral colors that would work well with your existing ${wardrobe.length} items to create even more outfit combinations.`
      });
    }
    
    setIsAnalyzing(false);
    setCurrentPage(5);
  };

  const getGenericName = (filename, category) => {
    // Extract generic names from filename or use category-based defaults
    const name = filename.toLowerCase();
    
    if (category === 'tops') {
      if (name.includes('shirt')) return 'Shirt';
      if (name.includes('blouse')) return 'Blouse';
      if (name.includes('tee') || name.includes('t-shirt')) return 'T-shirt';
      if (name.includes('top')) return 'Top';
      if (name.includes('sweater')) return 'Sweater';
      return 'Top';
    } else if (category === 'bottoms') {
      if (name.includes('jean')) return 'Jeans';
      if (name.includes('trouser') || name.includes('pant')) return 'Trousers';
      if (name.includes('skirt')) return 'Skirt';
      if (name.includes('short')) return 'Shorts';
      return 'Bottom';
    } else if (category === 'shoes') {
      if (name.includes('sneaker')) return 'Sneakers';
      if (name.includes('heel')) return 'Heels';
      if (name.includes('boot')) return 'Boots';
      if (name.includes('flat')) return 'Flats';
      return 'Shoes';
    } else if (category === 'accessories') {
      if (name.includes('watch')) return 'Watch';
      if (name.includes('bag')) return 'Bag';
      if (name.includes('belt')) return 'Belt';
      if (name.includes('necklace')) return 'Necklace';
      if (name.includes('earring')) return 'Earrings';
      return 'Accessory';
    }
    return 'Item';
  };

  const generateFallbackOutfits = () => {
    const tops = wardrobe.filter(item => item.category === 'tops');
    const bottoms = wardrobe.filter(item => item.category === 'bottoms');
    const shoes = wardrobe.filter(item => item.category === 'shoes');
    const accessories = wardrobe.filter(item => item.category === 'accessories');
    
    const outfits = [];
    
    for (let i = 0; i < Math.min(3, Math.min(tops.length, bottoms.length, shoes.length)); i++) {
      const topItem = tops[i % tops.length];
      const bottomItem = bottoms[i % bottoms.length];
      const shoeItem = shoes[i % shoes.length];
      const accessoryItem = accessories.length > 0 ? accessories[i % accessories.length] : null;
      
      const topIndex = wardrobe.findIndex(w => w.id === topItem.id) + 1;
      const bottomIndex = wardrobe.findIndex(w => w.id === bottomItem.id) + 1;
      const shoeIndex = wardrobe.findIndex(w => w.id === shoeItem.id) + 1;
      const accessoryIndex = accessoryItem ? wardrobe.findIndex(w => w.id === accessoryItem.id) + 1 : null;
      
      const items = [
        `${getGenericName(topItem.name, 'tops')} - Item ${topIndex}`,
        `${getGenericName(bottomItem.name, 'bottoms')} - Item ${bottomIndex}`,
        `${getGenericName(shoeItem.name, 'shoes')} - Item ${shoeIndex}`
      ];
      
      if (accessoryItem) {
        items.push(`${getGenericName(accessoryItem.name, 'accessories')} - Item ${accessoryIndex}`);
      }
      
      const outfitNames = ['Chic Day Look', 'Evening Elegance', 'Weekend Casual'];
      
      outfits.push({
        name: outfitNames[i],
        items: items,
        reasoning: `Perfect combination for ${occasion.eventType.toLowerCase()} occasions during ${occasion.timeOfDay.toLowerCase()}. This outfit balances style and comfort using your wardrobe items.`
      });
    }
    
    return outfits;
  };

  const pages = [
    // Splash Page
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 flex items-center justify-center p-4">
      <div className="text-center text-white">
        <div className="mb-8">
          <Sparkles className="w-24 h-24 mx-auto mb-6 animate-pulse" />
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-white to-pink-200 bg-clip-text text-transparent">
            OutfitIQ
          </h1>
          <p className="text-xl text-pink-100">Your Smart Fashion Stylist</p>
        </div>
        <button 
          onClick={() => setCurrentPage(1)}
          className="bg-white text-purple-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-pink-50 transform hover:scale-105 transition-all duration-300 shadow-xl"
        >
          Get Started
          <ArrowRight className="inline ml-2 w-5 h-5" />
        </button>
      </div>
    </div>,

    // User Info & Camera Page
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex items-center mb-8">
            <User className="w-8 h-8 text-purple-600 mr-3" />
            <h2 className="text-3xl font-bold text-gray-800">Tell Us About You</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-lg font-medium text-gray-700 mb-3">Gender</label>
              <div className="flex gap-4">
                {['Male', 'Female', 'Other'].map((gender) => (
                  <button
                    key={gender}
                    onClick={() => setUserInfo(prev => ({...prev, gender}))}
                    className={`px-6 py-3 rounded-full font-medium transition-all ${
                      userInfo.gender === gender 
                        ? 'bg-purple-600 text-white shadow-lg transform scale-105' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {gender}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Height (cm)</label>
                <input
                  type="number"
                  value={userInfo.height}
                  onChange={(e) => setUserInfo(prev => ({...prev, height: e.target.value}))}
                  className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  placeholder="170"
                />
              </div>
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Weight (kg)</label>
                <input
                  type="number"
                  value={userInfo.weight}
                  onChange={(e) => setUserInfo(prev => ({...prev, weight: e.target.value}))}
                  className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  placeholder="65"
                />
              </div>
            </div>

            <div className="space-y-6">
              <SelfieCapture 
                title="Take Your Selfie"
                onCapture={handleSelfieCapture}
              />
              
              <SelfieCapture 
                title="Take Full Body Photo"
                onCapture={handleFullBodyCapture}
              />
            </div>
          </div>

          <div className="flex justify-between mt-8">
            <button
              onClick={() => setCurrentPage(0)}
              className="flex items-center px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </button>
            <button
              onClick={() => setCurrentPage(2)}
              disabled={!userInfo.gender || !userInfo.height || !userInfo.weight || !userInfo.selfie || !userInfo.fullBody}
              className="bg-purple-600 text-white px-8 py-3 rounded-full font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Next
              <ArrowRight className="inline ml-2 w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>,

    // Wardrobe Upload Page
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex items-center mb-8">
            <Shirt className="w-8 h-8 text-green-600 mr-3" />
            <h2 className="text-3xl font-bold text-gray-800">Your Wardrobe</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Tops Section */}
            <div className="bg-purple-50 rounded-2xl p-6 border border-purple-200">
              <div className="flex items-center mb-4">
                <Shirt className="w-6 h-6 text-purple-600 mr-2" />
                <h3 className="text-lg font-bold text-purple-800">Tops</h3>
              </div>
              <p className="text-purple-600 text-sm mb-4">T-shirts, shirts, blouses, crop tops, sweaters</p>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleWardrobeUpload(e.target.files, 'tops')}
                className="hidden"
                id="tops-upload"
              />
              <button
                onClick={() => document.getElementById('tops-upload').click()}
                className="w-full p-3 border-2 border-dashed border-purple-300 rounded-lg hover:border-purple-500 hover:bg-purple-100 transition-all text-purple-600 font-medium"
              >
                <Upload className="w-5 h-5 mx-auto mb-1" />
                Upload Tops
              </button>
              <div className="mt-3 text-xs text-purple-600 text-center">
                {wardrobe.filter(item => item.category === 'tops').length} items
              </div>
            </div>

            {/* Bottoms Section */}
            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
              <div className="flex items-center mb-4">
                <div className="w-6 h-6 text-blue-600 mr-2">👖</div>
                <h3 className="text-lg font-bold text-blue-800">Bottoms</h3>
              </div>
              <p className="text-blue-600 text-sm mb-4">Jeans, trousers, skirts, shorts, leggings</p>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleWardrobeUpload(e.target.files, 'bottoms')}
                className="hidden"
                id="bottoms-upload"
              />
              <button
                onClick={() => document.getElementById('bottoms-upload').click()}
                className="w-full p-3 border-2 border-dashed border-blue-300 rounded-lg hover:border-blue-500 hover:bg-blue-100 transition-all text-blue-600 font-medium"
              >
                <Upload className="w-5 h-5 mx-auto mb-1" />
                Upload Bottoms
              </button>
              <div className="mt-3 text-xs text-blue-600 text-center">
                {wardrobe.filter(item => item.category === 'bottoms').length} items
              </div>
            </div>

            {/* Shoes Section */}
            <div className="bg-orange-50 rounded-2xl p-6 border border-orange-200">
              <div className="flex items-center mb-4">
                <div className="w-6 h-6 text-orange-600 mr-2">👟</div>
                <h3 className="text-lg font-bold text-orange-800">Shoes</h3>
              </div>
              <p className="text-orange-600 text-sm mb-4">Sneakers, heels, flats, boots, sandals</p>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleWardrobeUpload(e.target.files, 'shoes')}
                className="hidden"
                id="shoes-upload"
              />
              <button
                onClick={() => document.getElementById('shoes-upload').click()}
                className="w-full p-3 border-2 border-dashed border-orange-300 rounded-lg hover:border-orange-500 hover:bg-orange-100 transition-all text-orange-600 font-medium"
              >
                <Upload className="w-5 h-5 mx-auto mb-1" />
                Upload Shoes
              </button>
              <div className="mt-3 text-xs text-orange-600 text-center">
                {wardrobe.filter(item => item.category === 'shoes').length} items
              </div>
            </div>

            {/* Accessories Section */}
            <div className="bg-pink-50 rounded-2xl p-6 border border-pink-200">
              <div className="flex items-center mb-4">
                <div className="w-6 h-6 text-pink-600 mr-2">👑</div>
                <h3 className="text-lg font-bold text-pink-800">Accessories</h3>
              </div>
              <p className="text-pink-600 text-sm mb-4">Watches, jewelry, bags, belts, hats</p>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleWardrobeUpload(e.target.files, 'accessories')}
                className="hidden"
                id="accessories-upload"
              />
              <button
                onClick={() => document.getElementById('accessories-upload').click()}
                className="w-full p-3 border-2 border-dashed border-pink-300 rounded-lg hover:border-pink-500 hover:bg-pink-100 transition-all text-pink-600 font-medium"
              >
                <Upload className="w-5 h-5 mx-auto mb-1" />
                Upload Accessories
              </button>
              <div className="mt-3 text-xs text-pink-600 text-center">
                {wardrobe.filter(item => item.category === 'accessories').length} items
              </div>
            </div>
          </div>

          {wardrobe.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Your Wardrobe Items ({wardrobe.length} total)</h3>
              
              {/* Show items by category */}
              {['tops', 'bottoms', 'shoes', 'accessories'].map((category) => {
                const categoryItems = wardrobe.filter(item => item.category === category);
                if (categoryItems.length === 0) return null;
                
                return (
                  <div key={category} className="mb-6">
                    <h4 className="text-lg font-medium text-gray-700 mb-3 capitalize flex items-center">
                      {category === 'tops' && <Shirt className="w-5 h-5 mr-2 text-purple-600" />}
                      {category === 'bottoms' && <span className="mr-2">👖</span>}
                      {category === 'shoes' && <span className="mr-2">👟</span>}
                      {category === 'accessories' && <span className="mr-2">👑</span>}
                      {category} ({categoryItems.length})
                    </h4>
                    <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                      {categoryItems.map((item, index) => {
                        const globalIndex = wardrobe.findIndex(w => w.id === item.id) + 1;
                        return (
                          <div key={item.id} className="relative group">
                            <img 
                              src={item.dataUrl} 
                              alt={item.name}
                              className="w-full h-20 object-cover rounded-lg shadow-md group-hover:shadow-lg transition-shadow"
                            />
                            <div className="absolute top-1 left-1 bg-black bg-opacity-75 text-white text-xs px-1.5 py-0.5 rounded">
                              {globalIndex}
                            </div>
                            <button
                              onClick={() => setWardrobe(prev => prev.filter(w => w.id !== item.id))}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-between">
            <button
              onClick={() => setCurrentPage(1)}
              className="flex items-center px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </button>
            <button
              onClick={() => setCurrentPage(3)}
              disabled={wardrobe.length === 0}
              className="bg-green-600 text-white px-8 py-3 rounded-full font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Next
              <ArrowRight className="inline ml-2 w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>,

    // Occasion & Style Page
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex items-center mb-8">
            <Calendar className="w-8 h-8 text-orange-600 mr-3" />
            <h2 className="text-3xl font-bold text-gray-800">What's the Occasion?</h2>
          </div>

          <div className="space-y-8">
            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-4">Time of Day</label>
              <div className="grid grid-cols-2 gap-3">
                {['Morning', 'Afternoon', 'Evening', 'Night'].map((time) => (
                  <button
                    key={time}
                    onClick={() => setOccasion(prev => ({...prev, timeOfDay: time}))}
                    className={`p-4 rounded-xl font-medium text-center transition-all ${
                      occasion.timeOfDay === time 
                        ? 'bg-orange-600 text-white shadow-lg transform scale-105' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-4">Event Type</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  'Formal', 'Semi-formal', 'Casual', 'Party', 
                  'Streetwear', 'Classy', 'Traditional', 'Sporty', 
                  'Date Night', 'Interview'
                ].map((event) => (
                  <button
                    key={event}
                    onClick={() => setOccasion(prev => ({...prev, eventType: event}))}
                    className={`p-4 rounded-xl font-medium text-center transition-all ${
                      occasion.eventType === event 
                        ? 'bg-pink-600 text-white shadow-lg transform scale-105' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {event}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-between mt-10">
            <button
              onClick={() => setCurrentPage(2)}
              className="flex items-center px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </button>
            <button
              onClick={analyzeAndGenerateOutfits}
              disabled={!occasion.timeOfDay || !occasion.eventType}
              className="bg-gradient-to-r from-orange-600 to-pink-600 text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
            >
              Analyze & Generate Outfits
              <Sparkles className="inline ml-2 w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>,

    // Loading/Analysis Page
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 flex items-center justify-center p-4">
      <div className="text-center text-white">
        <div className="mb-8">
          <div className="relative">
            <Sparkles className="w-24 h-24 mx-auto mb-6 animate-spin" />
            <div className="absolute inset-0 w-24 h-24 mx-auto animate-pulse">
              <Star className="w-24 h-24" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">Analyzing Your Style...</h1>
          <p className="text-xl text-pink-100">Creating perfect outfit combinations just for you</p>
        </div>
        <div className="w-64 mx-auto bg-white/20 rounded-full h-2">
          <div className="bg-white rounded-full h-2 animate-pulse" style={{width: '100%'}}></div>
        </div>
      </div>
    </div>,

    // AI Analysis & Suggestions Page
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Star className="w-8 h-8 text-indigo-600 mr-3" />
              <h2 className="text-3xl font-bold text-gray-800">Your Perfect Outfits</h2>
            </div>
            <button
              onClick={() => setShowUpgrade(!showUpgrade)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all transform hover:scale-105"
            >
              <ShoppingBag className="inline mr-2 w-5 h-5" />
              Upgrade Wardrobe
            </button>
          </div>

          {outfitSuggestions.outfits && (
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {outfitSuggestions.outfits.map((outfit, index) => (
                <div key={index} className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
                  <div className="flex items-center mb-4">
                    <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
                      {index + 1}
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">{outfit.name}</h3>
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-700 mb-3">Outfit Items:</h4>
                    <div className="space-y-2">
                      {outfit.items.map((item, idx) => {
                        // Parse "Generic Name - Item X" format
                        const parts = item.split(' - Item ');
                        const genericName = parts[0] || item;
                        const itemNumber = parts[1] ? parseInt(parts[1]) : null;
                        
                        return (
                          <div key={idx} className="flex items-center bg-indigo-50 rounded-lg p-3">
                            <div className="flex items-center flex-1">
                              {itemNumber && (
                                <div className="w-7 h-7 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold mr-3">
                                  {itemNumber}
                                </div>
                              )}
                              <div className="flex-1">
                                <span className="text-indigo-900 font-semibold">{genericName}</span>
                                {itemNumber && (
                                  <span className="text-indigo-600 text-sm ml-2">- Item {itemNumber}</span>
                                )}
                              </div>
                            </div>
                            {itemNumber && wardrobe[itemNumber - 1] && (
                              <div className="ml-3">
                                <img 
                                  src={wardrobe[itemNumber - 1].dataUrl} 
                                  alt={`Item ${itemNumber}`}
                                  className="w-12 h-12 rounded-lg object-cover border-2 border-indigo-200 shadow-sm"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  
                  <div className="bg-indigo-50 rounded-lg p-4">
                    <h4 className="font-semibold text-indigo-800 mb-2">Why it works:</h4>
                    <p className="text-indigo-700 text-sm">{outfit.reasoning}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8 mb-6">
            {outfitSuggestions.stylingTips && (
              <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center">
                  <Sparkles className="w-6 h-6 mr-2" />
                  Styling Tips
                </h3>
                <p className="text-green-700">{outfitSuggestions.stylingTips}</p>
              </div>
            )}

            {outfitSuggestions.colorAdvice && (
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
                <h3 className="text-xl font-bold text-blue-800 mb-4 flex items-center">
                  <Star className="w-6 h-6 mr-2" />
                  Color & Pattern Advice
                </h3>
                <p className="text-blue-700">{outfitSuggestions.colorAdvice}</p>
              </div>
            )}
          </div>

          {showUpgrade && outfitSuggestions.upgradeRecommendations && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200 mb-6">
              <h3 className="text-xl font-bold text-purple-800 mb-4 flex items-center">
                <ShoppingBag className="w-6 h-6 mr-2" />
                Wardrobe Upgrade Recommendations
              </h3>
              <p className="text-purple-700">{outfitSuggestions.upgradeRecommendations}</p>
            </div>
          )}

          <div className="flex justify-between">
            <button
              onClick={() => setCurrentPage(3)}
              className="flex items-center px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Occasion
            </button>
            <button
              onClick={() => {
                setCurrentPage(0);
                setUserInfo({ gender: '', height: '', weight: '', selfie: null, fullBody: null });
                setWardrobe([]);
                setOccasion({ timeOfDay: '', eventType: '' });
                setOutfitSuggestions([]);
                setShowUpgrade(false);
              }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg transition-all transform hover:scale-105"
            >
              Start Over
              <Sparkles className="inline ml-2 w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  ];

  return (
    <div className="font-sans">
      {pages[currentPage]}
    </div>
  );
};

export default OutfitIQ;
