import React, { useState, useEffect } from 'react';
import { usePaystackPayment } from 'react-paystack';
import { Star, Utensils, MapPin, Phone, Mail, User, FileText, ShoppingCart, ChevronDown, ChevronUp, Plus, Minus, Instagram, Facebook, MessageCircle, Truck, Clock, History, ArrowLeft, Search } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import Markdown from 'react-markdown';

interface CartItem {
  product: typeof PRODUCTS[0];
  quantity: number;
}

const DELIVERY_OPTIONS = [
  { id: 'pickup', name: 'Pickup (In-store)', price: 0 },
  { id: 'standard', name: 'Standard Delivery', price: 1000 },
  { id: 'express', name: 'Express Delivery', price: 2500 }
];

const DELIVERY_TIME_SLOTS = [
  { id: 'asap', label: 'As soon as possible', price: 0 },
  { id: '12-2pm', label: '12 PM - 2 PM', price: 500 },
  { id: '6-8pm', label: '6 PM - 8 PM', price: 1000 }
];

const getOrderStatus = (orderDate: string) => {
  const now = new Date().getTime();
  const orderTime = new Date(orderDate).getTime();
  const diffMinutes = (now - orderTime) / (1000 * 60);

  if (diffMinutes < 2) return 'Processing';
  if (diffMinutes < 5) return 'Preparing';
  if (diffMinutes < 15) return 'Out for Delivery';
  return 'Delivered';
};

const getEstimatedDelivery = (orderDate: string) => {
  const orderTime = new Date(orderDate);
  orderTime.setMinutes(orderTime.getMinutes() + 30);
  return orderTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Processing': return 'bg-gray-100 text-gray-800';
    case 'Preparing': return 'bg-yellow-100 text-yellow-800';
    case 'Out for Delivery': return 'bg-blue-100 text-blue-800';
    case 'Delivered': return 'bg-green-100 text-green-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const PRODUCTS = [
  { id: 1, name: 'Jollof Rice', price: 3500, description: 'Vibrant Nigerian Jollof rice with grilled chicken, fried plantains, and fresh salad.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%201?width=400&height=400&nologo=true' },
  { id: 2, name: 'Fried Rice & Chicken', price: 4000, description: 'Nigerian-style fried rice served with spicy fried chicken, colorful vegetables, and garnish.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%202?width=400&height=400&nologo=true' },
  { id: 3, name: 'Egusi Soup', price: 3000, description: 'Thick Nigerian egusi soup with tender meat, served with pounded yam.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%203?width=400&height=400&nologo=true' },
  { id: 4, name: 'Efo Riro', price: 3200, description: 'Delicious Nigerian spinach stew (Efo Riro) with assorted meat and fish.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%204?width=400&height=400&nologo=true' },
  { id: 5, name: 'Suya', price: 2000, description: 'Spicy Nigerian beef suya skewers with sliced onions and peppers.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%205?width=400&height=400&nologo=true' },
  { id: 6, name: 'Moi Moi', price: 1500, description: 'Steamed Nigerian bean pudding (Moi Moi) with a colorful garnish.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%206?width=400&height=400&nologo=true' },
  { id: 7, name: 'Akara', price: 1200, description: 'Golden-fried Nigerian bean cakes (Akara) served with pepper sauce.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%207?width=400&height=400&nologo=true' },
  { id: 8, name: 'Pounded Yam & Ogbono Soup', price: 4000, description: 'Smooth pounded yam with rich Nigerian Ogbono soup with meat.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%208?width=400&height=400&nologo=true' },
  { id: 9, name: 'Pepper Soup', price: 2500, description: 'Hot Nigerian pepper soup with fish or goat meat.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%209?width=400&height=400&nologo=true' },
  { id: 10, name: 'Yam & Egg Sauce', price: 1800, description: 'Pan-fried yam cubes with spicy tomato and egg sauce.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%2010?width=400&height=400&nologo=true' },
  { id: 11, name: 'Plantain Chips', price: 1000, description: 'Crispy fried plantain chips, golden brown and appetizing.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%2011?width=400&height=400&nologo=true' },
  { id: 12, name: 'Boli (Grilled Plantain)', price: 1500, description: 'Charred Nigerian roasted plantains (Boli) with spicy pepper sauce.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%2012?width=400&height=400&nologo=true' },
  { id: 13, name: 'Ofada Rice & Ayamase', price: 3800, description: 'Nigerian Ofada rice served with spicy green Ayamase sauce and assorted meat.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%2013?width=400&height=400&nologo=true' },
  { id: 14, name: 'Okra Soup', price: 3000, description: 'Nigerian okra soup with meat and fish, served with fufu.', image: 'https://image.pollinations.ai/prompt/fast%20food%20item%2014?width=400&height=400&nologo=true' },
];

export default function App() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isSummaryOpen, setIsSummaryOpen] = useState(true);
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [timeSlot, setTimeSlot] = useState(DELIVERY_TIME_SLOTS[0].id);
  const [currentView, setCurrentView] = useState<'home' | 'history'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [nearbyBranches, setNearbyBranches] = useState<{text: string, links: {title: string, uri: string}[]} | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [orders, setOrders] = useState<any[]>(() => {
    const saved = localStorage.getItem('fiesta_orders');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (currentView === 'history') {
      const interval = setInterval(() => setCurrentTime(Date.now()), 30000);
      return () => clearInterval(interval);
    }
  }, [currentView]);

  const filteredProducts = PRODUCTS.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const deliveryFee = DELIVERY_OPTIONS.find(opt => opt.id === deliveryMethod)?.price || 0;
  const timeSlotFee = DELIVERY_TIME_SLOTS.find(opt => opt.id === timeSlot)?.price || 0;
  const amount = subtotal + deliveryFee + timeSlotFee;

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const findNearbyBranches = async () => {
    setIsLocating(true);
    setLocationError('');
    
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: "Find 3 good fast food restaurants nearby that could be our partner branches.",
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude
                }
              }
            }
          }
        });

        const text = response.text || '';
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const links: {title: string, uri: string}[] = [];
        
        chunks.forEach((chunk: any) => {
          if (chunk.maps?.uri) {
            links.push({
              title: chunk.maps.title || 'View on Google Maps',
              uri: chunk.maps.uri
            });
          }
        });

        setNearbyBranches({ text, links });
      } catch (err) {
        console.error(err);
        setLocationError('Failed to find nearby branches. Please try again.');
      } finally {
        setIsLocating(false);
      }
    }, (err) => {
      setLocationError('Unable to retrieve your location');
      setIsLocating(false);
    });
  };

  const addToCart = (product: typeof PRODUCTS[0]) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsSummaryOpen(true);
  };

  const config = {
    reference: (new Date()).getTime().toString(),
    email: email,
    amount: amount * 100, // Paystack expects amount in kobo
    publicKey: (import.meta as any).env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    currency: 'NGN',
    metadata: {
      custom_fields: [
        {
          display_name: "Customer Name",
          variable_name: "customer_name",
          value: name
        },
        {
          display_name: "Phone Number",
          variable_name: "phone_number",
          value: phone
        },
        {
          display_name: "Delivery Address",
          variable_name: "delivery_address",
          value: deliveryMethod === 'pickup' ? 'N/A (Pickup)' : address
        },
        {
          display_name: "Delivery Method",
          variable_name: "delivery_method",
          value: DELIVERY_OPTIONS.find(opt => opt.id === deliveryMethod)?.name || deliveryMethod
        },
        {
          display_name: "Delivery Fee",
          variable_name: "delivery_fee",
          value: `₦${deliveryFee}`
        },
        {
          display_name: "Time Slot",
          variable_name: "time_slot",
          value: DELIVERY_TIME_SLOTS.find(opt => opt.id === timeSlot)?.label || timeSlot
        },
        {
          display_name: "Time Slot Fee",
          variable_name: "time_slot_fee",
          value: `₦${timeSlotFee}`
        },
        {
          display_name: "Order Notes",
          variable_name: "order_notes",
          value: notes
        },
        {
          display_name: "Order Items",
          variable_name: "order_items",
          value: cart.map(item => `${item.quantity}x ${item.product.name}`).join(', ')
        }
      ]
    }
  };

  const initializePayment = usePaystackPayment(config);

  const onSuccess = (reference: any) => {
    alert(`Payment successful! Reference: ${reference.reference}`);
    const newOrder = {
      id: reference.reference,
      date: new Date().toISOString(),
      items: cart,
      total: amount,
      status: 'Processing',
      deliveryMethod: DELIVERY_OPTIONS.find(opt => opt.id === deliveryMethod)?.name,
      timeSlot: DELIVERY_TIME_SLOTS.find(opt => opt.id === timeSlot)?.label
    };
    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    localStorage.setItem('fiesta_orders', JSON.stringify(updatedOrders));
    setCart([]);
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setNotes('');
    setCurrentView('history');
  };

  const onClose = () => {
    alert('Transaction was not completed');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !amount) return;
    initializePayment({ onSuccess, onClose });
  };

  return (
    <div className="min-h-screen bg-[#fffcf9] font-sans text-gray-900 flex flex-col">
      {/* Header */}
      <header className="bg-red-600 text-white py-6 shadow-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('home')}>
            <Utensils className="w-8 h-8" />
            <h1 className="text-2xl font-bold tracking-tight">FIESTA Fast Food</h1>
          </div>
          <nav className="hidden md:flex gap-6 font-medium items-center">
            <button onClick={() => { setCurrentView('home'); setTimeout(() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="hover:text-red-200 transition-colors">Menu</button>
            <button onClick={() => { setCurrentView('home'); setTimeout(() => document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="hover:text-red-200 transition-colors">Order Now</button>
            <button onClick={() => setCurrentView('history')} className="hover:text-red-200 transition-colors flex items-center gap-1"><History className="w-4 h-4" /> Order History</button>
          </nav>
        </div>
      </header>

      {currentView === 'home' ? (
        <>
      {/* Hero Section */}
      <div className="relative bg-gray-900 text-white">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="https://image.pollinations.ai/prompt/A%20bowl%20of%20Jollof%20rice%20with%20chicken%20drumsticks%2C%20green%20peas%2C%20and%20carrots%20on%20a%20white%20background%2C%20top-down%20view%2C%20realistic%20food%20photography?width=1920&height=600&nologo=true"
            alt="Delicious Nigerian Food"
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 py-24 md:py-32 flex flex-col items-center text-center">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 drop-shadow-lg">Experience the True Taste of Nigeria</h2>
          <p className="text-lg md:text-xl max-w-2xl mb-10 text-gray-100 drop-shadow-md">Authentic, vibrant, and incredibly delicious fast food delivered straight to your door.</p>
          <a href="#menu" className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-full transition-colors shadow-lg text-lg">
            Order Now
          </a>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 py-12 max-w-5xl" id="menu">
        {/* Menu Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Our Menu</h2>
          
          <div className="max-w-md mx-auto mb-10 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-full leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm transition-all shadow-sm hover:shadow"
              placeholder="Search for a meal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No meals found matching "{searchQuery}"</p>
              <button 
                onClick={() => setSearchQuery('')}
                className="mt-4 text-red-600 hover:text-red-700 font-medium"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {filteredProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100">
                  <div className="aspect-square overflow-hidden rounded-xl mb-4 bg-gray-100">
                    <img src={product.image} alt={product.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </div>
                  <h3 className="text-xl font-semibold mb-1">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2" title={product.description}>{product.description}</p>
                  <div className="mt-auto flex justify-between items-center pt-2">
                    <p className="text-red-600 font-bold text-lg">₦{product.price.toLocaleString()}</p>
                    <button 
                      onClick={() => addToCart(product)}
                      className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm"
                    >
                      Add to Order
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Order Form Section */}
        <section className="mb-16 max-w-2xl mx-auto" id="order">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Place Your Order</h2>
          
          {/* Collapsible Order Summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
            <button 
              type="button"
              onClick={() => setIsSummaryOpen(!isSummaryOpen)}
              className="w-full p-4 flex justify-between items-center bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <span className="font-semibold text-gray-800 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-red-600" />
                Order Summary ({cart.reduce((acc, item) => acc + item.quantity, 0)} items)
              </span>
              {isSummaryOpen ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
            </button>
            
            {isSummaryOpen && (
              <div className="p-4 border-t border-gray-100">
                {cart.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Your order is empty. Add items from the menu.</p>
                ) : (
                  <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item.product.id} className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                            <button type="button" onClick={() => updateQuantity(item.product.id, -1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 hover:text-red-600"><Minus className="w-3 h-3" /></button>
                            <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                            <button type="button" onClick={() => updateQuantity(item.product.id, 1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 hover:text-red-600"><Plus className="w-3 h-3" /></button>
                          </div>
                          <span className="font-medium text-gray-800">{item.product.name}</span>
                        </div>
                        <span className="text-gray-600 font-medium">₦{(item.product.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
                      <div className="flex justify-between items-center text-gray-600">
                        <span>Subtotal</span>
                        <span>₦{subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-gray-600">
                        <span>Delivery Fee</span>
                        <span>{deliveryFee === 0 ? 'Free' : `₦${deliveryFee.toLocaleString()}`}</span>
                      </div>
                      {timeSlotFee > 0 && (
                        <div className="flex justify-between items-center text-gray-600">
                          <span>Time Slot Fee</span>
                          <span>₦{timeSlotFee.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                        <span className="font-bold text-gray-800">Total Amount</span>
                        <span className="font-bold text-red-600 text-xl">₦{amount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-5">
            
            <div className="space-y-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="tel"
                  placeholder="Phone Number"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-10 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                />
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">Delivery Method</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {DELIVERY_OPTIONS.map((option) => (
                    <div 
                      key={option.id}
                      onClick={() => setDeliveryMethod(option.id)}
                      className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center text-center transition-all ${deliveryMethod === option.id ? 'border-red-600 bg-red-50 ring-1 ring-red-600' : 'border-gray-200 hover:border-red-300 bg-white'}`}
                    >
                      <Truck className={`w-6 h-6 mb-2 ${deliveryMethod === option.id ? 'text-red-600' : 'text-gray-400'}`} />
                      <span className="font-semibold text-sm text-gray-800">{option.name}</span>
                      <span className="text-xs text-gray-500 mt-1">{option.price === 0 ? 'Free' : `+₦${option.price.toLocaleString()}`}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">Preferred Time</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {DELIVERY_TIME_SLOTS.map((option) => (
                    <div 
                      key={option.id}
                      onClick={() => setTimeSlot(option.id)}
                      className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center text-center transition-all ${timeSlot === option.id ? 'border-red-600 bg-red-50 ring-1 ring-red-600' : 'border-gray-200 hover:border-red-300 bg-white'}`}
                    >
                      <Clock className={`w-6 h-6 mb-2 ${timeSlot === option.id ? 'text-red-600' : 'text-gray-400'}`} />
                      <span className="font-semibold text-sm text-gray-800">{option.label}</span>
                      <span className="text-xs text-gray-500 mt-1">{option.price === 0 ? 'Free' : `+₦${option.price.toLocaleString()}`}</span>
                    </div>
                  ))}
                </div>
              </div>

              {deliveryMethod !== 'pickup' && (
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MapPin className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Delivery Address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="pl-10 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
              )}

              <div className="relative">
                <div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none">
                  <FileText className="h-5 w-5 text-gray-400" />
                </div>
                <textarea
                  placeholder="Order Notes (e.g., No onions, extra spicy)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="pl-10 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cart.length === 0 || amount === 0}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-colors shadow-md hover:shadow-lg active:transform active:scale-[0.98]"
            >
              {cart.length === 0 ? 'Add items to order' : `Pay Now (₦${amount.toLocaleString()})`}
            </button>
          </form>
        </section>

        {/* Testimonials */}
        <section className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">What Our Customers Say</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex text-yellow-400 mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
              </div>
              <p className="text-gray-700 italic">"Best food in town! The burger was incredibly juicy and the delivery was super fast."</p>
              <p className="mt-4 font-semibold text-gray-900">- Sarah M.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex text-yellow-400 mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
              </div>
              <p className="text-gray-700 italic">"Fast delivery and tasty meals! The chicken and chips is my absolute favorite."</p>
              <p className="mt-4 font-semibold text-gray-900">- David O.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Contact & Social Section */}
      <section className="bg-white py-16 border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">Get in Touch</h2>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">Contact Information</h3>
              <ul className="space-y-4 text-gray-600">
                <li className="flex items-center gap-4">
                  <div className="bg-red-50 p-3 rounded-full text-red-600"><Phone className="w-5 h-5" /></div>
                  <span className="text-lg">+234 800 FIESTA</span>
                </li>
                <li className="flex items-center gap-4">
                  <div className="bg-red-50 p-3 rounded-full text-red-600"><MessageCircle className="w-5 h-5" /></div>
                  <span className="text-lg">WhatsApp: +234 800 123 4567</span>
                </li>
                <li className="flex items-center gap-4">
                  <div className="bg-red-50 p-3 rounded-full text-red-600"><Mail className="w-5 h-5" /></div>
                  <span className="text-lg">hello@fiestafoods.com</span>
                </li>
                <li className="flex items-center gap-4">
                  <div className="bg-red-50 p-3 rounded-full text-red-600"><MapPin className="w-5 h-5" /></div>
                  <span className="text-lg">123 Flavor Street, Lagos, Nigeria</span>
                </li>
              </ul>
              <div className="pt-6">
                <h4 className="font-semibold text-gray-800 mb-4">Follow Us</h4>
                <div className="flex gap-4">
                  <a href="#" className="bg-gray-100 p-3 rounded-full text-gray-600 hover:bg-red-600 hover:text-white transition-colors"><Instagram className="w-5 h-5" /></a>
                  <a href="#" className="bg-gray-100 p-3 rounded-full text-gray-600 hover:bg-red-600 hover:text-white transition-colors"><Facebook className="w-5 h-5" /></a>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 h-full w-full shadow-inner border border-gray-100 flex flex-col">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-red-600" /> Find Partner Branches Near You
              </h4>
              
              {!nearbyBranches && !isLocating && (
                <div className="flex-grow flex flex-col items-center justify-center text-center space-y-4">
                  <p className="text-gray-500">Allow location access to discover our partner fast-food branches in your area.</p>
                  <button 
                    onClick={findNearbyBranches}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium transition-colors"
                  >
                    Locate Me
                  </button>
                  {locationError && <p className="text-red-500 text-sm">{locationError}</p>}
                </div>
              )}

              {isLocating && (
                <div className="flex-grow flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                </div>
              )}

              {nearbyBranches && (
                <div className="flex-grow flex flex-col overflow-hidden">
                  <div className="overflow-y-auto flex-grow pr-2 markdown-body text-sm text-gray-700 space-y-2">
                    <Markdown>{nearbyBranches.text}</Markdown>
                  </div>
                  {nearbyBranches.links.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <h5 className="font-medium text-gray-800 mb-2 text-sm">Map Links:</h5>
                      <ul className="space-y-2">
                        {nearbyBranches.links.map((link, idx) => (
                          <li key={idx}>
                            <a href={link.uri} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline text-sm flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {link.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <button 
                    onClick={() => setNearbyBranches(null)}
                    className="mt-4 text-sm text-gray-500 hover:text-gray-700 text-center w-full"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      </>
      ) : (
        <main className="flex-grow container mx-auto px-4 py-12 max-w-4xl">
          <button onClick={() => setCurrentView('home')} className="mb-6 flex items-center gap-2 text-red-600 font-medium hover:text-red-700 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Menu
          </button>
          <h2 className="text-3xl font-bold mb-8 text-gray-800">Your Order History</h2>
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100">No past orders found.</p>
          ) : (
            <div className="space-y-6">
              {orders.map(order => {
                const currentStatus = getOrderStatus(order.date);
                const isDelivered = currentStatus === 'Delivered';
                return (
                  <div key={order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-100">
                      <div>
                        <p className="text-sm text-gray-500">Order #{order.id}</p>
                        <p className="font-medium">{new Date(order.date).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusColor(currentStatus)}`}>
                          {currentStatus}
                        </span>
                        {!isDelivered && (
                          <p className="text-sm text-gray-500 mt-2">
                            Est. Delivery: <span className="font-medium text-gray-800">{getEstimatedDelivery(order.date)}</span>
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2 mb-4">
                      {order.items.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span>{item.quantity}x {item.product.name}</span>
                          <span className="text-gray-600">₦{(item.product.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                      <div className="text-sm text-gray-500">
                        <p>Delivery: {order.deliveryMethod}</p>
                        <p>Time: {order.timeSlot}</p>
                      </div>
                      <p className="font-bold text-lg text-red-600">Total: ₦{order.total.toLocaleString()}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 text-center">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-center items-center gap-2 mb-6">
            <Utensils className="w-6 h-6 text-red-500" />
            <span className="text-xl font-bold text-white">FIESTA Fast Food</span>
          </div>
          <p className="mb-6 max-w-md mx-auto">Bringing the best of Nigerian cuisine to your doorstep. Fast, fresh, and full of flavor.</p>
          <div className="flex justify-center gap-6 mb-8">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <p className="text-gray-500">&copy; {new Date().getFullYear()} FIESTA Fast Food. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
