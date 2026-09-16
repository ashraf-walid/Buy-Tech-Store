'use client';

import { useState, useEffect } from "react";
import SmartSection from "@/app/dashboard/SmartFields";
import { fieldsBasic, fieldsMedia, fieldsPricing, fieldsSpecs, productTabs } from "@/lib/fieldDefinitions";
import Image from 'next/image';

const initialState = {
    id: "",
    name: "",
    brand: "",
    model: "",
    category: "",
    subCategory: "",
    tags: [],
    description: "",
    image: "",
    images: [],
    price: null,
    discount: null,
    stock: null,
    warranty: "",
    condition: "",
    badge: "",
    releaseYear: null,
    extraFeatures: [],
    specs: {
        cpu: {
            brand: "",
            model: "",
            generation: null,
            baseClock: null,
            boostClock: null,
            cores: null,
            threads: null,
        },
        gpu: {
            brand: "",
            model: "",
            dedicated: false,
        },
        ram: {
            size: null,
            unit: "GB",
            type: "",
            speed: null,
        },
        storage: {
            capacity: null,
            unit: "GB",
            type: "",
            interface: "",
        },
        screen: {
            size: null,
            unit: "inch",
            resolution: "",
            type: "",
            refreshRate: null,
            antiGlare: false,
        },
        battery: {
            capacity: null,
            unit: "Wh",
            cells: null,
        },
        OperatingSystem: "",
        ports: [],
        connectivity: [],
        weight: null,
        keyboardLanguage: "",
        bodyMaterial: "",
        color: "",
        maxMemory: null,
        camera: "",
        audio: "",
    },
};

export default function AddProduct() {
    const [productData, setProductData] = useState(initialState);
    const [isDataSending, setIsDataSending] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [mainImageFile, setMainImageFile] = useState(null);
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [mainImagePreview, setMainImagePreview] = useState(null);
    const [galleryPreviews, setGalleryPreviews] = useState([]);
    const [activeTab, setActiveTab] = useState('basic');
    const [uploadProgress, setUploadProgress] = useState(0);

    // Create preview URLs when files change
    useEffect(() => {
        if (mainImageFile) {
            const url = URL.createObjectURL(mainImageFile);
            setMainImagePreview(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setMainImagePreview(null);
        }
    }, [mainImageFile]);

    useEffect(() => {
        const urls = galleryFiles.map(file => URL.createObjectURL(file));
        setGalleryPreviews(urls);
        return () => {
            urls.forEach(url => URL.revokeObjectURL(url));
        };
    }, [galleryFiles]);

    const sendData = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");
        setUploadProgress(0);

        if (!productData.name.trim()) return setError("Product name is required");
        if (!productData.brand.trim()) return setError("Brand is required");
        if (productData.price <= 0) return setError("Price must be greater than 0");

        setIsDataSending(true);
        try {
            const { mainImageUrl, galleryUrls } = await uploadImages();

            // Prepare the product data, removing any properties that shouldn't be sent as empty strings
            const { image, images, ...restOfData } = productData;

            const productToSend = {
                ...restOfData,
                image: mainImageUrl || undefined,
                images: galleryUrls && galleryUrls.length > 0 ? galleryUrls : [],
            };

            // Clean up specs if they are mostly empty
            if (productToSend.specs) {
                // Ensure null values are handled correctly for Mongoose Number types
                const cleanSpecs = (obj) => {
                    const newObj = { ...obj };
                    Object.keys(newObj).forEach(key => {
                        if (newObj[key] === "" || newObj[key] === null) {
                            delete newObj[key];
                        } else if (typeof newObj[key] === 'object' && !Array.isArray(newObj[key])) {
                            newObj[key] = cleanSpecs(newObj[key]);
                            if (Object.keys(newObj[key]).length === 0) delete newObj[key];
                        }
                    });
                    return newObj;
                };
                // productToSend.specs = cleanSpecs(productToSend.specs);
            }

            const response = await fetch("/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(productToSend),
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(`Server error: ${response.status} ${errText}`);
            }

            setProductData(initialState);
            setMainImageFile(null);
            setGalleryFiles([]);
            setMessage("✅ Product added successfully with images!");
            setActiveTab('basic');
            setTimeout(() => setMessage(""), 5000);
        } catch (err) {
            console.error("Error sending product:", err);
            setError(err.message || "Upload or server error");
        } finally {
            setUploading(false);
            setIsDataSending(false);
            setUploadProgress(0);
        }
    };

    const uploadImages = async () => {
        try {
            setUploading(true);
            let mainImageUrl = null;
            const galleryUrls = [];
            const totalFiles = (mainImageFile ? 1 : 0) + galleryFiles.length;
            let uploadedFiles = 0;

            if (mainImageFile) {
                const formData = new FormData();
                formData.append("file", mainImageFile);

                const res = await fetch("/api/uploadImages", { method: "POST", body: formData });
                const data = await res.json();

                if (data.url) mainImageUrl = { url: data.url, public_id: data.public_id };
                uploadedFiles++;
                setUploadProgress(Math.round((uploadedFiles / totalFiles) * 100));
            }

            for (const file of galleryFiles) {
                const formData = new FormData();
                formData.append("file", file);

                const res = await fetch("/api/uploadImages", { method: "POST", body: formData });
                const data = await res.json();

                if (data.url) galleryUrls.push({ url: data.url, public_id: data.public_id });
                uploadedFiles++;
                setUploadProgress(Math.round((uploadedFiles / totalFiles) * 100));
            }

            return { mainImageUrl, galleryUrls };
        } catch (err) {
            console.error("Upload error:", err);
            throw new Error("Error uploading images to Cloudinary");
        }
    };

    const handleRemoveMainImage = () => {
        setMainImageFile(null);
        setMainImagePreview(null);
    };

    const handleRemoveGalleryFile = (index) => {
        setGalleryFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleReset = () => {
        setProductData(initialState);
        setMainImageFile(null);
        setGalleryFiles([]);
        setMessage("");
        setError("");
        setActiveTab('basic');
    };

    const tabs = productTabs;

    return (
        <div className="w-full max-w-6xl mx-auto space-y-2.5 sm:space-y-3.5 p-1.5 sm:p-3 md:p-4">
            {/* Header */}
            <div className="px-1">
                <h1 className="text-lg sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <span className="text-blue-600 text-lg sm:text-xl">➕</span>
                    <span>Add New Product</span>
                </h1>
                <p className="text-xs sm:text-sm text-gray-500">Create a new product listing with all details</p>
            </div>

            {/* Alerts */}
            {(error || message) && (
                <div>
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-2.5 sm:p-3.5 rounded-r-xl flex items-center gap-2 sm:gap-3 animate-slideDown shadow-xs">
                            <span className="text-lg sm:text-2xl shrink-0">⚠️</span>
                            <div>
                                <p className="font-semibold text-xs sm:text-sm text-red-800">Error</p>
                                <p className="text-xs sm:text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    )}
                    {message && (
                        <div className="bg-green-50 border-l-4 border-green-500 p-2.5 sm:p-3.5 rounded-r-xl flex items-center gap-2 sm:gap-3 animate-slideDown shadow-xs">
                            <span className="text-lg sm:text-2xl shrink-0">✅</span>
                            <div>
                                <p className="font-semibold text-xs sm:text-sm text-green-800">Success</p>
                                <p className="text-xs sm:text-sm text-green-700">{message}</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Main Form Card */}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-md sm:shadow-lg overflow-hidden border border-gray-200">
                {/* Tabs Navigation - Sticky below mobile header (top-16 = 64px) */}
                <div className="sticky top-16 lg:top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-md p-1.5 sm:p-2.5 shadow-xs">
                        <div className="grid grid-cols-5 gap-1 sm:gap-2 bg-gray-100/90 p-1 rounded-xl border border-gray-200/60 shadow-inner">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 py-1.5 sm:py-2.5 px-1 sm:px-3 rounded-lg transition-all duration-200 text-center ${activeTab === tab.id
                                        ? 'bg-white text-blue-600 shadow-md font-bold scale-[1.02]'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/40 font-medium'
                                        }`}
                                >
                                    <span className="text-base sm:text-lg shrink-0">{tab.icon}</span>
                                    <span className="text-[10px] sm:text-xs md:text-sm font-semibold truncate">
                                        <span className="block sm:hidden">{tab.shortLabel || tab.label}</span>
                                        <span className="hidden sm:block">{tab.label}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Progress Bar during Upload */}
                    {uploading && (
                        <div className="px-3 sm:px-4 md:px-6 pt-3 sm:pt-4">
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 sm:p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs sm:text-sm font-semibold text-blue-700">Uploading Images...</span>
                                    <span className="text-xs sm:text-sm font-bold text-blue-700">{uploadProgress}%</span>
                                </div>
                                <div className="w-full bg-blue-200 rounded-full h-2.5 sm:h-3 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full transition-all duration-300 rounded-full"
                                        style={{ width: `${uploadProgress}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Form Content */}
                    <div className="p-3 sm:p-5 md:p-6">
                        <div className="space-y-4 sm:space-y-6">
                            {activeTab === 'basic' && (
                                <div className="animate-fadeIn">
                                    <SmartSection
                                        legend="Basic Information"
                                        fields={fieldsBasic}
                                        data={productData}
                                        setData={setProductData}
                                        disabled={isDataSending}
                                    />
                                </div>
                            )}

                            {activeTab === 'media' && (
                                <div className="animate-fadeIn">
                                    <SmartSection
                                        legend="Media & Tags"
                                        fields={fieldsMedia}
                                        data={productData}
                                        setData={setProductData}
                                        disabled={isDataSending}
                                    />
                                </div>
                            )}

                            {activeTab === 'pricing' && (
                                <div className="animate-fadeIn">
                                    <SmartSection
                                        legend="Pricing & Stock"
                                        fields={fieldsPricing}
                                        data={productData}
                                        setData={setProductData}
                                        disabled={isDataSending}
                                    />
                                </div>
                            )}

                            {activeTab === 'specs' && (
                                <div className="animate-fadeIn">
                                    <SmartSection
                                        legend="Specifications"
                                        fields={fieldsSpecs}
                                        data={productData}
                                        setData={setProductData}
                                        disabled={isDataSending}
                                    />
                                </div>
                            )}

                            {activeTab === 'images' && (
                                <div className="space-y-4 sm:space-y-6 animate-fadeIn">
                                    {/* Main Image Section */}
                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 border-2 border-blue-200 shadow-sm">
                                        <h3 className="font-semibold text-base sm:text-lg mb-3 sm:mb-4 flex items-center gap-2">
                                            <span>🖼️</span> Main Product Image
                                        </h3>
                                        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-center sm:items-start">
                                            {mainImagePreview && (
                                                <div className="relative group w-full sm:w-auto flex justify-center sm:block">
                                                    <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-xl overflow-hidden shadow-lg border-4 border-white bg-white">
                                                        <Image
                                                            src={mainImagePreview}
                                                            alt="Main product"
                                                            width={160}
                                                            height={160}
                                                            className="w-full h-full object-contain"
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={handleRemoveMainImage}
                                                        className="absolute -top-2 -right-2 sm:-right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110"
                                                        disabled={isDataSending}
                                                    >
                                                        ×
                                                    </button>
                                                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/70 text-white px-2.5 py-0.5 rounded-full text-xs font-medium">
                                                        Preview
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex-1 w-full min-w-0">
                                                <label className="block cursor-pointer w-full">
                                                    <div className="border-3 border-dashed border-blue-300 rounded-xl p-4 sm:p-6 md:p-8 hover:border-blue-500 hover:bg-blue-50 transition-all text-center">
                                                        <div className="text-3xl sm:text-4xl md:text-5xl mb-2 sm:mb-3">📤</div>
                                                        <p className="text-blue-600 font-semibold text-sm sm:text-base mb-1">
                                                            Upload Main Image
                                                        </p>
                                                        <p className="text-gray-500 text-xs sm:text-sm">PNG, JPG, WebP up to 5MB</p>
                                                    </div>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => setMainImageFile(e.target.files[0] || null)}
                                                        className="hidden"
                                                        disabled={isDataSending}
                                                    />
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Gallery Images Section */}
                                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 border-2 border-green-200 shadow-sm">
                                        <h3 className="font-semibold text-base sm:text-lg mb-3 sm:mb-4 flex items-center gap-2">
                                            <span>🎨</span> Product Gallery
                                        </h3>

                                        {/* Gallery Images Preview */}
                                        {galleryPreviews.length > 0 && (
                                            <div className="mb-4">
                                                <p className="text-xs sm:text-sm text-gray-600 mb-2.5 font-medium">Selected Images ({galleryPreviews.length}):</p>
                                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 sm:gap-3">
                                                    {galleryPreviews.map((previewUrl, index) => (
                                                        <div key={index} className="relative group aspect-square">
                                                            <div className="w-full h-full rounded-lg overflow-hidden shadow-md border-2 border-white bg-white">
                                                                <Image
                                                                    src={previewUrl}
                                                                    alt={`Gallery ${index + 1}`}
                                                                    width={112}
                                                                    height={112}
                                                                    className="w-full h-full object-contain"
                                                                />
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveGalleryFile(index)}
                                                                className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs shadow-lg opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all"
                                                                disabled={isDataSending}
                                                            >
                                                                ×
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Upload Gallery Button */}
                                        <label className="inline-block cursor-pointer w-full">
                                            <div className="border-2 border-dashed border-green-300 rounded-xl p-4 sm:p-6 hover:border-green-500 hover:bg-green-50 transition-all text-center">
                                                <div className="text-3xl sm:text-4xl mb-2">🖼️</div>
                                                <p className="text-green-600 font-semibold text-sm sm:text-base mb-1">Add Gallery Images</p>
                                                <p className="text-gray-500 text-xs sm:text-sm">Select multiple images at once</p>
                                            </div>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={(e) => setGalleryFiles(Array.from(e.target.files || []))}
                                                className="hidden"
                                                disabled={isDataSending}
                                            />
                                        </label>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sticky Footer Actions for Mobile */}
                    <div className="sticky bottom-0 z-30 border-t border-gray-200 bg-gray-50/95 backdrop-blur-md px-3 sm:px-5 md:px-6 py-3 sm:py-4 flex flex-col-reverse sm:flex-row justify-between items-center gap-2.5 sm:gap-4 shadow-lg sm:shadow-none">
                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={isDataSending}
                            className="w-full sm:w-auto px-5 sm:px-6 py-2.5 border-2 border-gray-300 text-gray-700 text-xs sm:text-base rounded-xl hover:bg-gray-100 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <span>🔄</span> Reset Form
                        </button>
                        <button
                            onClick={sendData}
                            disabled={isDataSending || uploading}
                            className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-base rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md sm:shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {uploading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Uploading...
                                </>
                            ) : isDataSending ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <span>✨</span> Add Product
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <style dangerouslySetInnerHTML={{ __html: `
                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    @keyframes slideDown {
                        from { transform: translateY(-10px); opacity: 0; }
                        to { transform: translateY(0); opacity: 1; }
                    }
                    .animate-fadeIn {
                        animation: fadeIn 0.3s ease-out;
                    }
                    .animate-slideDown {
                        animation: slideDown 0.3s ease-out;
                    }
                    .scrollbar-hide::-webkit-scrollbar {
                        display: none;
                    }
                    .scrollbar-hide {
                        -ms-overflow-style: none;
                        scrollbar-width: none;
                    }
                ` }} />
        </div>
    );
}