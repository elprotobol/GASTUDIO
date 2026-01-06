
import React, { useState } from 'react';
import { useCondo } from '../contexts/CondoContext';
import { GoogleGenAI } from '@google/genai';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Bell, AlertTriangle, CheckCircle, Sparkles, Send } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { invoices, notifications, addNotification, apartments, buildings } = useCondo();
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Calculate generic stats
  const totalOutstanding = invoices
    .filter(i => i.status !== 'PAID' && i.status !== 'CANCELLED')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);

  const pendingInvoicesCount = invoices.filter(i => i.status === 'PENDING' || i.status === 'OVERDUE').length;
  
  // Data for chart: Outstanding debt by month
  const debtByMonth = invoices
    .filter(i => i.status !== 'PAID' && i.status !== 'CANCELLED')
    .reduce((acc: any, curr) => {
      const key = `${curr.year}-${curr.month + 1}`;
      if (!acc[key]) acc[key] = 0;
      acc[key] += curr.totalAmount;
      return acc;
    }, {});

  const chartData = Object.keys(debtByMonth).map(key => ({
    name: key,
    debt: debtByMonth[key]
  }));

  // Gemini Integration for Announcements
  const handleGenerateAnnouncement = async () => {
    if (!aiPrompt || !process.env.API_KEY) return;
    setIsGenerating(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Draft a short, professional condominium announcement notification about: ${aiPrompt}. Keep it under 50 words. Format as plain text.`,
      });

      addNotification({
        id: Date.now().toString(),
        title: 'Announcement (AI Drafted)',
        content: response.text.trim(),
        date: new Date().toISOString().split('T')[0],
        type: 'INFO'
      });
      setAiPrompt('');
    } catch (error) {
      console.error("Gemini Error:", error);
      alert("Failed to generate content. Please check API Key.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Outstanding Debt</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">${totalOutstanding.toFixed(2)}</h3>
            </div>
            <div className="p-2 bg-red-50 rounded-lg text-red-600">
              <AlertTriangle size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Pending Invoices</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">{pendingInvoicesCount}</h3>
            </div>
            <div className="p-2 bg-yellow-50 rounded-lg text-yellow-600">
              <Bell size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Units</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">{apartments.length}</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <CheckCircle size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Debt Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Debt Overview by Month</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="debt" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Notifications Panel */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Bell size={20} />
            General Notifications
          </h3>
          
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 max-h-64">
            {notifications.length === 0 && <p className="text-gray-400 text-sm">No notifications yet.</p>}
            {notifications.map(n => (
              <div key={n.id} className={`p-4 rounded-lg border-l-4 ${n.type === 'ALERT' ? 'border-red-500 bg-red-50' : 'border-blue-500 bg-blue-50'}`}>
                <div className="flex justify-between">
                  <h4 className="font-semibold text-gray-800">{n.title}</h4>
                  <span className="text-xs text-gray-500">{n.date}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{n.content}</p>
              </div>
            ))}
          </div>

          {/* AI Composer */}
          <div className="mt-auto border-t pt-4">
            <label className="text-xs font-semibold text-indigo-600 flex items-center gap-1 mb-2">
              <Sparkles size={14} /> AI Announcement Composer
            </label>
            <div className="flex gap-2">
              <input 
                type="text" 
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Water shutdown on Monday..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
              />
              <button 
                onClick={handleGenerateAnnouncement}
                disabled={isGenerating || !aiPrompt}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400 flex items-center justify-center transition-all"
              >
                 {isGenerating ? <div className="animate-spin h-4 w-4 border-2 border-white rounded-full border-t-transparent"/> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
