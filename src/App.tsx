import React, { useState, useRef } from 'react';
import { Sparkles, BookOpen, User, Heart, Wand2, Loader2, Image as ImageIcon, Upload, Save, CheckCircle, Download, FolderOpen, Trash2, LayoutDashboard, ChevronRight, LogOut, Settings, X, Palette, Type as TypeIcon, BrainCircuit, Book, ChevronLeft, Plus, FileJson, FileText, Info, PlusCircle } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { generateStory, StoryParams, generateImagePrompt, generateIllustration, generate3DCharacter, FullStory, StoryPage, suggestFont, regeneratePagePrompt } from './services/geminiService';

// import { supabase } from './services/supabaseClient';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const BOOK_SIZES = [
  { name: 'Pocket Book', width: 4.25, height: 6.875, category: 'Book Sizes' },
  { name: 'Novella', width: 5, height: 8, category: 'Book Sizes' },
  { name: 'Digest', width: 5.5, height: 8.5, category: 'Book Sizes' },
  { name: 'A5', width: 5.83, height: 8.27, category: 'Book Sizes' },
  { name: 'US Trade', width: 6, height: 9, category: 'Book Sizes' },
  { name: 'Royal', width: 6.14, height: 9.21, category: 'Book Sizes' },
  { name: 'Executive', width: 7, height: 10, category: 'Book Sizes' },
  { name: 'Crown Quarto', width: 7.44, height: 9.68, category: 'Book Sizes' },
  { name: 'Small Square', width: 7.5, height: 7.5, category: 'Book Sizes' },
  { name: 'A4', width: 8.27, height: 11.69, category: 'Additional Sizes' },
  { name: 'Square', width: 8.5, height: 8.5, category: 'Additional Sizes' },
  { name: 'US Letter', width: 8.5, height: 11, category: 'Additional Sizes' },
  { name: 'Small Landscape', width: 9, height: 7, category: 'Additional Sizes' },
  { name: 'US Letter Landscape', width: 11, height: 8.5, category: 'Additional Sizes' },
  { name: 'A4 Landscape', width: 11.69, height: 8.27, category: 'Additional Sizes' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'story' | 'character' | 'projects' | 'upload'>('projects');
  const [customThemes, setCustomThemes] = useState<string[]>([]);
  const [isAddingTheme, setIsAddingTheme] = useState(false);
  const [newThemeName, setNewThemeName] = useState('');
  const [uploadedBook, setUploadedBook] = useState<FullStory | null>(null);
  const [uploadedPageImages, setUploadedPageImages] = useState<Record<number, string | null>>({});
  const [uploadedCoverImage, setUploadedCoverImage] = useState<string | null>(null);
  const [params, setParams] = useState<StoryParams>({
    childName: '',
    age: 5,
    interests: '',
    theme: 'Rừng Phép Thuật',
    keyPrompt: '',
    pageCount: 5,
    language: 'Tiếng Việt',
    font: 'Disney Style',
    color: '#4285F4',
  });
  const [dimensions, setDimensions] = useState({ width: 8.5, height: 11 });
  const [story, setStory] = useState<FullStory | null>(null);
  const [pageImages, setPageImages] = useState<Record<number, string | null>>({});
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [character3D, setCharacter3D] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [charName, setCharName] = useState('');
  const [charSku, setCharSku] = useState('');
  const [charOrderId, setCharOrderId] = useState('');
  const [charType, setCharType] = useState<'Person' | 'Pet' | 'Object'>('Person');
  const [charGender, setCharGender] = useState<'Boy' | 'Girl'>('Boy');
  const [charAge, setCharAge] = useState(5);
  const [charEyeColor, setCharEyeColor] = useState('Nâu');
  const [enableTextOverlay, setEnableTextOverlay] = useState(false);
  const [petType, setPetType] = useState('');
  const [petBreed, setPetBreed] = useState('');
  const [objectType, setObjectType] = useState('');
  const [objectDescription, setObjectDescription] = useState('');
  const [projects, setProjects] = useState<any[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [charLoading, setCharLoading] = useState(false);
  const [isSuggestingFont, setIsSuggestingFont] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [selectedImageInfo, setSelectedImageInfo] = useState<{ url: string, type: 'story' | 'character', page?: number | 'cover' | string } | null>(null);
  const [isManualMode, setIsManualMode] = useState(false);
  const [manualStoryInput, setManualStoryInput] = useState('');
  const [activePage, setActivePage] = useState<number | 'cover' | string>('cover');
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewStyle, setPreviewStyle] = useState<'paperback' | 'hardcover'>('paperback');
  const [previewPage, setPreviewPage] = useState(0);
  const [textBgOpacity, setTextBgOpacity] = useState(0.4);
  const [bulkGenerating, setBulkGenerating] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ current: 0, total: 0 });
  const [bulkResults, setBulkResults] = useState<{ page: number | 'cover' | string, success: boolean }[]>([]);
  const [generationMode, setGenerationMode] = useState<'classic' | 'double'>('classic');
  const [textPositions, setTextPositions] = useState<Record<number | 'cover', { x: number, y: number }>>({
    'cover': { x: 50, y: 80 }
  });
  
  const [isModalHidden, setIsModalHidden] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [jsonImportValue, setJsonImportValue] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getSafeImageUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('data:image')) return url;
    
    // Convert old Drive URL format to the more reliable one
    if (url.includes('drive.google.com/uc?')) {
      const match = url.match(/[?&]id=([^&]+)/);
      if (match && match[1]) {
        return `https://lh3.googleusercontent.com/d/${match[1]}`;
      }
    }
    
    return url;
  };

  const formatStoryText = (text: string, childName: string, useMarkdown = true) => {
    if (!text || !childName) return text;
    
    // First, strip any existing asterisks from the text to prevent double-formatting or stray characters
    const cleanText = text.replace(/\*/g, '');
    
    // Case-insensitive replacement of childName with BOLD UPPERCASE
    const regex = new RegExp(`(${childName})`, 'gi');
    return cleanText.replace(regex, (match) => {
      const upper = match.toUpperCase();
      return useMarkdown ? `**${upper}**` : upper;
    });
  };

  const splitImage = (base64: string): Promise<{ left: string, right: string }> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ left: base64, right: base64 });
          return;
        }
        const width = img.width / 2;
        const height = img.height;
        canvas.width = width;
        canvas.height = height;

        // Left half
        ctx.drawImage(img, 0, 0, width, height, 0, 0, width, height);
        const left = canvas.toDataURL('image/png');

        // Right half
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, width, 0, width, height, 0, 0, width, height);
        const right = canvas.toDataURL('image/png');

        resolve({ left, right });
      };
      img.onerror = () => resolve({ left: base64, right: base64 });
      img.src = base64;
    });
  };

  React.useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const scriptUrl = import.meta.env.VITE_GOOGLE_SCRIPT_URL;
    if (!scriptUrl) {
      console.warn('VITE_GOOGLE_SCRIPT_URL is not set. Skipping fetchProjects.');
      return;
    }
    
    try {
      const response = await fetch(scriptUrl);
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      
      // Map Google Sheets data to match the expected format
      const mappedData = data.map((p: any) => ({
        ...p,
        story_content: p.story_content, // Already a string
        page_images: p.page_images ? JSON.parse(p.page_images) : {},
        text_positions: p.text_positions ? JSON.parse(p.text_positions) : null,
        dimensions: p.dimensions ? JSON.parse(p.dimensions) : null,
        illustration_url: p.cover_image && (p.cover_image.startsWith('http') || p.cover_image.startsWith('data:image')) ? p.cover_image : null,
        character_3d_url: p.character_3d && (p.character_3d.startsWith('http') || p.character_3d.startsWith('data:image')) ? p.character_3d : null,
        original_image_url: p.original_image_url && (p.original_image_url.startsWith('http') || p.original_image_url.startsWith('data:image')) ? p.original_image_url : null,
        sku: p.sku,
        order_id: p.order_id,
        char_type: p.char_type,
        age: Number(p.age),
        gender: p.gender,
        eye_color: p.eye_color,
        pet_type: p.pet_type,
        pet_breed: p.pet_breed,
        object_type: p.object_type,
        object_description: p.object_description,
        key_prompt: p.key_prompt,
        font: p.font,
        color: p.color,
        text_bg_opacity: p.text_bg_opacity !== undefined ? Number(p.text_bg_opacity) : 0.4
      }));
      
      setProjects(mappedData);
    } catch (err) {
      console.error('Error fetching projects from Google Sheets:', err);
    }
  };

  const resetProject = () => {
    setCurrentProjectId(null);
    setStory(null);
    setPageImages({});
    setCoverImage(null);
    setCharacter3D(null);
    setUploadedImage(null);
    setCharName('');
    setCharSku('');
    setCharOrderId('');
    setCharType('Person');
    setCharAge(5);
    setCharGender('Boy');
    setCharEyeColor('Nâu');
    setPetType('');
    setPetBreed('');
    setParams({
      childName: '',
      age: 5,
      interests: '',
      theme: 'Khu Rừng Kỳ Diệu',
      keyPrompt: '',
      pageCount: 5,
      language: 'Tiếng Việt',
      font: 'Disney Style',
      color: '#4285F4',
    });
    setActiveTab('story');
  };

  const loadProject = (project: any) => {
    setCurrentProjectId(project.id);
    setActiveTab('story');
    setParams({
      childName: project.child_name || '',
      age: project.age || 5,
      interests: project.interests || '',
      theme: project.theme || 'Khu Rừng Kỳ Diệu',
      keyPrompt: project.key_prompt || '',
      pageCount: 5, // Default or derived if needed
      language: 'Tiếng Việt', // Default or derived if needed
      font: project.font || 'Disney Style',
      color: project.color || '#4285F4',
    });
    
    // Handle legacy or new story format
    if (typeof project.story_content === 'string' && project.story_content.startsWith('{')) {
      try {
        const parsed = JSON.parse(project.story_content);
        setStory(parsed);
      } catch (e) {
        setStory(null);
      }
    } else {
      // Legacy format or null
      setStory(null);
    }

    setPageImages(project.page_images || {});
    setCoverImage(project.illustration_url);
    setCharacter3D(project.character_3d_url);
    setUploadedImage(project.original_image_url);
    setCharName(project.child_name || '');
    setCharSku(project.sku || '');
    setCharOrderId(project.order_id || '');
    setCharType(project.char_type || 'Person');
    setCharAge(project.age || 5);
    setCharGender(project.gender || 'Boy');
    setCharEyeColor(project.eye_color || 'Nâu');
    setPetType(project.pet_type || '');
    setPetBreed(project.pet_breed || '');
    setObjectType(project.object_type || '');
    setObjectDescription(project.object_description || '');
    
    // Restore editor states
    if (project.text_positions) setTextPositions(project.text_positions);
    if (project.text_bg_opacity !== undefined) setTextBgOpacity(project.text_bg_opacity);
    if (project.dimensions) setDimensions(project.dimensions);
  };

  const deleteProject = async (id: string) => {
    const scriptUrl = import.meta.env.VITE_GOOGLE_SCRIPT_URL;
    if (!scriptUrl) return;

    try {
      const response = await fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors', // Apps Script often requires no-cors for simple posts
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id })
      });
      // Since no-cors doesn't allow reading response, we assume success or handle via re-fetch
      setProjects(projects.filter(p => p.id !== id));
      if (currentProjectId === id) {
        resetProject();
      }
    } catch (err) {
      console.error('Error deleting project from Google Sheets:', err);
    }
  };

  const handleImportJson = (jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      
      // Update Params
      const newParams = { ...params };
      if (data.book_setup?.theme) newParams.theme = data.book_setup.theme;
      if (data.character_profile?.name) {
        newParams.childName = data.character_profile.name;
        setCharName(data.character_profile.name);
      }
      if (data.book_setup?.page_count) {
        newParams.pageCount = data.book_setup.page_count;
      }
      if (data.book_setup?.font) newParams.font = data.book_setup.font;
      
      // Color mapping (rough)
      if (data.book_setup?.text_color) {
        const colorMap: Record<string, string> = {
          'xanh lá': '#22c55e',
          'đỏ': '#ef4444',
          'xanh dương': '#3b82f6',
          'vàng': '#eab308',
          'tím': '#a855f7',
          'cam': '#f97316',
          'đen': '#000000',
          'trắng': '#ffffff'
        };
        const colorKey = data.book_setup.text_color.toLowerCase();
        newParams.color = colorMap[colorKey] || data.book_setup.text_color;
      }
      
      // Map character type
      if (data.character_profile?.type) {
        const type = data.character_profile.type.toLowerCase();
        if (type.includes('person') || type.includes('child') || type.includes('bé')) {
          setCharType('Person');
        } else if (type.includes('pet') || type.includes('con vật')) {
          setCharType('Pet');
        } else {
          setCharType('Object');
          setObjectDescription(`${data.character_profile.appearance || ''} ${data.character_profile.colors || ''} ${data.character_profile.outfit || ''}`.trim());
          if (type.includes('bear') || type.includes('gấu')) {
            setObjectType('plush');
          }
        }
      }

      // Update Story
      const newStory: FullStory = {
        id: data.id || crypto.randomUUID(),
        title: data.title || data.cover?.title_text || 'Untitled Story',
        summary: data.summary || '',
        character_profile: {
          name: data.character_profile?.name || '',
          type: data.character_profile?.type || '',
          appearance: data.character_profile?.appearance || '',
          outfit: data.character_profile?.outfit || '',
          colors: data.character_profile?.colors || '',
          unique_traits: data.character_profile?.unique_traits || ''
        },
        book_setup: {
          language: data.book_setup?.language || 'Tiếng Việt',
          size: data.book_setup?.size || '8.5x11',
          theme: data.book_setup?.theme || '',
          tone: data.book_setup?.tone || '',
          page_count: data.book_setup?.page_count || data.pages?.length || 5,
          text_color: data.book_setup?.text_color || '',
          font: data.book_setup?.font || '',
          illustration_style: data.book_setup?.illustration_style || 'soft watercolor, pastel, children\'s book'
        },
        cover: {
          title_text: data.cover?.title_text || data.title || '',
          subtitle: data.cover?.subtitle || '',
          description: data.cover?.description || '',
          image_prompt: data.cover?.image_prompt || ''
        },
        pages: (data.pages || []).map((p: any) => ({
          page: p.page || 1,
          is_double: p.is_double || false,
          text: p.text || '',
          layout: p.layout || '',
          design: {
            text_color: p.design?.text_color || '',
            font: p.design?.font || '',
            background: p.design?.background || ''
          },
          image_prompt: p.image_prompt || ''
        })).sort((a: any, b: any) => a.page - b.page),
        lesson_end: data.lesson_end || ''
      };

      setStory(newStory);
      setParams(newParams);
      setActiveTab('story');
      setActivePage('cover');
      setIsImportModalOpen(false);
      setJsonImportValue('');
      
      return true;
    } catch (e) {
      console.error("Failed to parse imported JSON", e);
      alert("Định dạng JSON không hợp lệ. Vui lòng kiểm tra lại.");
      return false;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(reader.result as string);
      setCharacter3D(null); // Reset generated character when new image is uploaded
    };
    reader.readAsDataURL(file);
  };

  const handleBookUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        setUploadedBook(data.story);
        setUploadedPageImages(data.pageImages || {});
        setUploadedCoverImage(data.coverImage || null);
      } catch (error) {
        console.error("Error parsing book file:", error);
      }
    };
    reader.readAsText(file);
  };

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const updatePageText = (page: number, newText: string) => {
    if (!story) return;
    const updatedPages = story.pages.map(p => 
      p.page === page ? { ...p, text: newText } : p
    );
    setStory({ ...story, pages: updatedPages });
  };

  const updateStoryTitle = (newTitle: string) => {
    if (!story) return;
    setStory({ 
      ...story, 
      title: newTitle,
      cover: { ...story.cover, title_text: newTitle }
    });
  };

  const handleSuggestFont = async () => {
    if (!story) return;
    setIsSuggestingFont(true);
    try {
      const storyText = story.pages.map(p => p.text).join(' ');
      const suggested = await suggestFont(params.theme, storyText);
      setParams(prev => ({ ...prev, font: suggested }));
    } catch (error) {
      console.error(error);
    } finally {
      setIsSuggestingFont(false);
    }
  };

  const handleAddTheme = () => {
    if (newThemeName.trim()) {
      setCustomThemes(prev => [...prev, newThemeName.trim()]);
      setParams(prev => ({ ...prev, theme: newThemeName.trim() }));
      setNewThemeName('');
      setIsAddingTheme(false);
    }
  };

  const downloadProjectJSON = () => {
    const projectData = {
      story,
      pageImages,
      coverImage,
      params,
      textPositions,
      textBgOpacity,
      dimensions
    };
    const jsonBlob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const jsonUrl = URL.createObjectURL(jsonBlob);
    const jsonLink = document.createElement('a');
    jsonLink.href = jsonUrl;
    jsonLink.download = `${story?.title || 'story'}.json`;
    document.body.appendChild(jsonLink);
    jsonLink.click();
    document.body.removeChild(jsonLink);
    URL.revokeObjectURL(jsonUrl);
  };

  const downloadFullBookPDF = async () => {
    const { jsPDF } = await import('jspdf');
    const html2canvas = (await import('html2canvas')).default;
    
    const doc = new jsPDF({
      orientation: dimensions.width > dimensions.height ? 'landscape' : 'portrait',
      unit: 'in',
      format: [dimensions.width, dimensions.height]
    });

    const pagesToRender = [
      { type: 'cover', image: coverImage, title: story?.title },
      ...(story?.pages.map(p => ({ type: 'page', image: pageImages[p.page], text: p.text, page: p.page })) || [])
    ];

    setLoading(true);
    try {
      for (let i = 0; i < pagesToRender.length; i++) {
        const page = pagesToRender[i];
        if (i > 0) doc.addPage([dimensions.width, dimensions.height]);

        // Create a temporary container for rendering
        const container = document.createElement('div');
        container.style.width = `${dimensions.width * 96}px`;
        container.style.height = `${dimensions.height * 96}px`;
        container.style.position = 'fixed';
        container.style.top = '-10000px';
        container.style.left = '-10000px';
        container.style.backgroundColor = 'white';
        container.style.overflow = 'hidden';
        
        const content = document.createElement('div');
        content.style.width = '100%';
        content.style.height = '100%';
        content.style.position = 'relative';
        
        if (page.image) {
          const img = document.createElement('img');
          img.src = page.image;
          img.style.width = '100%';
          img.style.height = '100%';
          img.style.objectFit = 'cover';
          img.crossOrigin = 'anonymous';
          content.appendChild(img);
        }

        if (enableTextOverlay) {
          const textOverlay = document.createElement('div');
          textOverlay.style.position = 'absolute';
          const pos = textPositions[page.type === 'cover' ? 'cover' : (page as any).page] || { x: 50, y: 80 };
          textOverlay.style.left = `${pos.x}%`;
          textOverlay.style.top = `${pos.y}%`;
          textOverlay.style.transform = 'translate(-50%, -50%)';
          textOverlay.style.width = '80%';
          textOverlay.style.textAlign = 'center';
          textOverlay.style.padding = '20px';
          textOverlay.style.borderRadius = '20px';
          textOverlay.style.backgroundColor = `rgba(255, 255, 255, ${textBgOpacity})`;
          textOverlay.style.backdropFilter = 'blur(8px)';
          textOverlay.style.color = params.color;
          textOverlay.style.fontFamily = params.font === 'Disney Style' ? 'serif' : 'sans-serif';
          textOverlay.style.fontSize = '24px';
          textOverlay.style.fontWeight = 'bold';
          textOverlay.innerText = page.type === 'cover' ? (page as any).title || '' : (page as any).text || '';
          content.appendChild(textOverlay);
        }

        container.appendChild(content);
        document.body.appendChild(container);

        const canvas = await html2canvas(container, {
          useCORS: true,
          scale: 2,
          logging: false,
          backgroundColor: null
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        doc.addImage(imgData, 'JPEG', 0, 0, dimensions.width, dimensions.height);
        
        document.body.removeChild(container);
      }

      doc.save(`${story?.title || 'story'}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setLoading(false);
    }
  };

  const TextToolbar = () => (
    <div 
      className="flex items-center gap-2 bg-stone-800/95 backdrop-blur-md p-1.5 rounded-full shadow-2xl border border-white/20 mb-3 pointer-events-auto"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-1 px-2 border-r border-white/10">
        <Palette className="w-3.5 h-3.5 text-stone-400" />
        <input 
          type="color" 
          value={params.color}
          onChange={(e) => setParams(prev => ({ ...prev, color: e.target.value }))}
          className="w-6 h-6 rounded-full border-none cursor-pointer bg-transparent"
        />
      </div>
      
      <div className="flex items-center gap-1 px-2 border-r border-white/10">
        <TypeIcon className="w-3.5 h-3.5 text-stone-400" />
        <select 
          value={params.font}
          onChange={(e) => setParams(prev => ({ ...prev, font: e.target.value }))}
          className="bg-transparent text-white text-[10px] font-bold outline-none cursor-pointer"
        >
          <option value="Disney Style" className="text-stone-900">Disney</option>
          <option value="Pixar Style" className="text-stone-900">Pixar</option>
          <option value="Comic Sans" className="text-stone-900">Comic</option>
          <option value="Elegant Serif" className="text-stone-900">Elegant</option>
          <option value="Modern Sans" className="text-stone-900">Modern</option>
          <option value="Handwritten" className="text-stone-900">Hand</option>
        </select>
      </div>

      <button
        onClick={handleSuggestFont}
        disabled={isSuggestingFont}
        className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive-600 hover:bg-olive-500 text-white text-[10px] font-bold transition-all disabled:opacity-50"
      >
        {isSuggestingFont ? <Loader2 className="w-3 h-3 animate-spin" /> : <BrainCircuit className="w-3 h-3" />}
        <span>AI Gợi ý Font</span>
      </button>
    </div>
  );

  const handleTextDrag = (page: number | 'cover', e: React.MouseEvent | React.TouchEvent) => {
    // Find the closest ancestor that represents the image container
    // We look for the relative group (main view) or the aspect-square relative (modal view)
    const container = (e.currentTarget as HTMLElement).closest('.relative.group') || 
                     (e.currentTarget as HTMLElement).closest('.aspect-square.relative');
    if (!container) return;

    const rect = container.getBoundingClientRect();
    
    const updatePos = (clientX: number, clientY: number) => {
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      
      setTextPositions(prev => ({
        ...prev,
        [page]: { 
          x: Math.max(0, Math.min(100, x)), 
          y: Math.max(0, Math.min(100, y)) 
        }
      }));
    };

    const onMouseMove = (moveEvent: MouseEvent) => {
      updatePos(moveEvent.clientX, moveEvent.clientY);
    };

    const onTouchMove = (touchEvent: TouchEvent) => {
      updatePos(touchEvent.touches[0].clientX, touchEvent.touches[0].clientY);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    const onTouchEnd = () => {
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
    };

    if ('clientX' in e) {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    } else {
      document.addEventListener('touchmove', onTouchMove);
      document.addEventListener('touchend', onTouchEnd);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const handleGenerateCharacter = async () => {
    if (!uploadedImage) return;
    
    setCharLoading(true);
    try {
      const result = await generate3DCharacter(uploadedImage, {
        type: charType,
        name: charName,
        gender: charGender,
        age: charAge.toString(),
        eyeColor: charEyeColor,
        petType: petType,
        petBreed: petBreed,
        objectType: objectType,
        objectDescription: objectDescription,
        font: params.font,
        color: params.color
      });
      
      if (result) {
        setCharacter3D(result);
      } else {
        alert("Không thể tạo nhân vật 3D lúc này (có thể do hết hạn mức API). Bạn có thể bấm 'Lưu dự án' để lưu lại thông tin và quay lại sau.");
      }
    } catch (err) {
      console.error(err);
      alert("Đã có lỗi xảy ra khi tạo nhân vật. Vui lòng thử lại hoặc lưu dự án để tiếp tục sau.");
    } finally {
      setCharLoading(false);
    }
  };

  const getNumericAspectRatio = () => {
    const ratio = dimensions.width / dimensions.height;
    if (Math.abs(ratio - 1) < 0.1) return 1;
    if (ratio > 1.5) return 16/9;
    if (ratio > 1.2) return 4/3;
    if (ratio < 0.6) return 9/16;
    if (ratio < 0.8) return 3/4;
    return 1;
  };

  const getAspectRatio = () => {
    const ratio = dimensions.width / dimensions.height;
    if (Math.abs(ratio - 1) < 0.1) return "1:1";
    if (ratio > 1.5) return "16:9";
    if (ratio > 1.2) return "4:3";
    if (ratio < 0.6) return "9:16";
    if (ratio < 0.8) return "3:4";
    return "1:1";
  };

  const parseManualStory = (input: string): FullStory | null => {
    try {
      // Try to parse as JSON first
      const data = JSON.parse(input);
      
      // Handle flat array format: [{ page: 1, type: 'cover', text: '...', image_prompt: '...' }, ...]
      if (Array.isArray(data)) {
        const coverObj = data.find(item => item.type === 'cover' || item.page === 0);
        const pageObjs = data.filter(item => item.type === 'page' || (typeof item.page === 'number' && item.page > 0));
        
        if (coverObj && pageObjs.length > 0) {
          return {
            id: crypto.randomUUID(),
            title: coverObj.text || 'Untitled Story',
            summary: '',
            character_profile: { 
              name: params.childName, 
              type: charType, 
              appearance: '', 
              outfit: '', 
              colors: '', 
              unique_traits: '' 
            },
            book_setup: { 
              language: params.language, 
              size: `${dimensions.width}x${dimensions.height}`, 
              theme: params.theme, 
              tone: '', 
              page_count: pageObjs.length, 
              text_color: params.color, 
              font: params.font, 
              illustration_style: '' 
            },
            cover: { 
              title_text: coverObj.text || 'Untitled Story', 
              subtitle: '', 
              description: '', 
              image_prompt: coverObj.image_prompt || '' 
            },
            pages: pageObjs.map((p: any, index: number) => ({
              page: p.page || (index + 1),
              text: p.text || '',
              image_prompt: p.image_prompt || '',
              is_double: p.is_double || false,
              layout: p.layout || '',
              design: { 
                text_color: params.color, 
                font: params.font, 
                background: p.design?.background || '' 
              }
            })).sort((a: any, b: any) => a.page - b.page),
            lesson_end: ''
          };
        }
      }
      
      // Handle nested object format: { title: '...', cover_prompt: '...', pages: [...] }
      if (data && data.title && data.cover_prompt && Array.isArray(data.pages)) {
        return { 
          id: crypto.randomUUID(),
          title: data.title, 
          summary: data.summary || '',
          character_profile: { 
            name: params.childName, 
            type: charType, 
            appearance: '', 
            outfit: '', 
            colors: '', 
            unique_traits: '' 
          },
          book_setup: { 
            language: params.language, 
            size: `${dimensions.width}x${dimensions.height}`, 
            theme: params.theme, 
            tone: '', 
            page_count: data.pages.length, 
            text_color: params.color, 
            font: params.font, 
            illustration_style: '' 
          },
          cover: { 
            title_text: data.title, 
            subtitle: data.subtitle || '', 
            description: data.cover_description || '', 
            image_prompt: data.cover_prompt 
          },
          pages: data.pages.map((p: any, index: number) => ({
            page: p.page || (index + 1),
            text: p.text || '',
            image_prompt: p.image_prompt || '',
            is_double: p.is_double || false,
            layout: p.layout || '',
            design: { 
              text_color: params.color, 
              font: params.font, 
              background: p.design?.background || '' 
            }
          })).sort((a: any, b: any) => a.page - b.page),
          lesson_end: data.lesson_end || ''
        };
      }
      
      // Fallback to old format if it's not JSON but looks like the old format
      const lines = input.split('\n').map(l => l.trim()).filter(l => l);
      let title = '';
      let image_prompt = '';
      const pages: any[] = [];
      let currentPage: any = null;

      for (let line of lines) {
        if (line.toLowerCase().startsWith('title:')) {
          title = line.substring(6).trim();
        } else if (line.toLowerCase().startsWith('cover prompt:')) {
          image_prompt = line.substring(13).trim();
        } else if (line.toLowerCase().startsWith('page')) {
          if (currentPage) pages.push(currentPage);
          const match = line.match(/\d+/);
          currentPage = { 
            page: match ? parseInt(match[0]) : pages.length + 1, 
            text: '', 
            image_prompt: '',
            is_double: false,
            layout: '',
            design: { text_color: params.color, font: params.font, background: '' }
          };
        } else if (line.toLowerCase().startsWith('text:')) {
          if (currentPage) currentPage.text = line.substring(5).trim();
        } else if (line.toLowerCase().startsWith('prompt:')) {
          if (currentPage) currentPage.image_prompt = line.substring(7).trim();
        }
      }
      if (currentPage) pages.push(currentPage);
      
      if (title && image_prompt && pages.length > 0) {
        return { 
          id: crypto.randomUUID(),
          title, 
          summary: '',
          character_profile: { name: params.childName, type: charType, appearance: '', outfit: '', colors: '', unique_traits: '' },
          book_setup: { 
            language: params.language, 
            size: `${dimensions.width}x${dimensions.height}`, 
            theme: params.theme, 
            tone: '', 
            page_count: pages.length, 
            text_color: params.color, 
            font: params.font, 
            illustration_style: '' 
          },
          cover: { title_text: title, subtitle: '', description: '', image_prompt },
          pages: pages.sort((a, b) => a.page - b.page),
          lesson_end: ''
        };
      }
      return null;
    } catch (e) {
      // If JSON parsing fails, try the old format
      try {
        const lines = input.split('\n').map(l => l.trim()).filter(l => l);
        let title = '';
        let image_prompt = '';
        const pages: any[] = [];
        let currentPage: any = null;

        for (let line of lines) {
          if (line.toLowerCase().startsWith('title:')) {
            title = line.substring(6).trim();
          } else if (line.toLowerCase().startsWith('cover prompt:')) {
            image_prompt = line.substring(13).trim();
          } else if (line.toLowerCase().startsWith('page')) {
            if (currentPage) pages.push(currentPage);
            const match = line.match(/\d+/);
            currentPage = { 
              page: match ? parseInt(match[0]) : pages.length + 1, 
              text: '', 
              image_prompt: '',
              is_double: false,
              layout: '',
              design: { text_color: params.color, font: params.font, background: '' }
            };
          } else if (line.toLowerCase().startsWith('text:')) {
            if (currentPage) currentPage.text = line.substring(5).trim();
          } else if (line.toLowerCase().startsWith('prompt:')) {
            if (currentPage) currentPage.image_prompt = line.substring(7).trim();
          }
        }
        if (currentPage) pages.push(currentPage);
        
        if (title && image_prompt && pages.length > 0) {
          return { 
            id: crypto.randomUUID(),
            title, 
            summary: '',
            character_profile: { name: params.childName, type: charType, appearance: '', outfit: '', colors: '', unique_traits: '' },
            book_setup: { 
              language: params.language, 
              size: `${dimensions.width}x${dimensions.height}`, 
              theme: params.theme, 
              tone: '', 
              page_count: pages.length, 
              text_color: params.color, 
              font: params.font, 
              illustration_style: '' 
            },
            cover: { title_text: title, subtitle: '', description: '', image_prompt },
            pages: pages.sort((a, b) => a.page - b.page),
            lesson_end: ''
          };
        }
      } catch (innerError) {
        console.error("Parsing error:", innerError);
      }
      return null;
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true);
    setStory(null);
    setPageImages({});
    setCoverImage(null);
    setPreviewPage(0);
    
    try {
      if (isManualMode) {
        if (!manualStoryInput.trim()) {
          alert("Vui lòng nhập nội dung truyện.");
          setLoading(false);
          return;
        }
        const manualStory = parseManualStory(manualStoryInput);
        if (!manualStory) {
          alert("Định dạng nhập không đúng. Vui lòng kiểm tra lại cấu trúc (Title, Cover Prompt, Page X, Text, Prompt).");
          setLoading(false);
          return;
        }
        setStory(manualStory);
      } else {
        if (!params.childName) {
          alert("Vui lòng nhập tên của bé.");
          setLoading(false);
          return;
        }
        const storyResult = await generateStory({
          ...params,
          charType,
          charGender,
          petType,
          petBreed,
          objectType,
          objectDescription
        });
        setStory(storyResult);
      }
    } catch (error) {
      console.error(error);
      alert("Đã có lỗi xảy ra khi tạo truyện (có thể do hết hạn mức API). Vui lòng thử lại hoặc bấm 'Lưu dự án' để lưu lại thông tin hiện tại.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegeneratePrompt = async (page: number | 'cover' | string) => {
    if (!story) return;
    setLoading(true);
    try {
      let characterTypeLabel = "";
      let characterContext = "";

      // Map IDs to descriptive labels (re-using logic from geminiService for consistency)
      const petTypeMap: Record<string, string> = {
        'dog': 'Chó (Dog)', 'cat': 'Mèo (Cat)', 'rabbit': 'Thỏ (Rabbit)', 'hamster': 'Hamster', 'bird': 'Chim (Bird)', 'fish': 'Cá (Fish)'
      };
      const objectTypeMap: Record<string, string> = {
        'plush': 'Thú nhồi bông (Plush/Teddy Bear)', 'car': 'Xe đồ chơi (Toy Car)', 'music': 'Nhạc cụ (Musical Instrument)', 'book': 'Sách (Book)', 'ball': 'Quả bóng (Ball)', 'art': 'Dụng cụ vẽ (Art Tool)'
      };

      if (charType === 'Person') {
        characterTypeLabel = "em bé (human child)";
        characterContext = `Nhân vật chính là một em bé tên là ${params.childName}, ${params.age} tuổi, giới tính ${charGender === 'Boy' ? 'Nam' : 'Nữ'}.`;
      } else if (charType === 'Pet') {
        const petLabel = petTypeMap[petType || ''] || petType || 'thú cưng';
        characterTypeLabel = `thú cưng ${petLabel}`;
        characterContext = `Nhân vật chính là một thú cưng tên là ${params.childName}. Loại: ${petLabel}. Giống: ${petBreed || 'Chưa xác định'}.`;
      } else if (charType === 'Object') {
        const objectLabel = objectTypeMap[objectType || ''] || objectType || 'đồ vật';
        characterTypeLabel = `vật thể ${objectLabel}`;
        characterContext = `Nhân vật chính là một đồ vật tên là ${params.childName}. Loại: ${objectLabel}. Mô tả: ${objectDescription || 'Sinh động'}.`;
      }

      const pageText = page === 'cover' ? (story?.title || '') : (story?.pages?.find(p => p.page === page)?.text || '');
      
      const newPrompt = await regeneratePagePrompt(
        params.childName,
        characterTypeLabel,
        characterContext,
        pageText,
        params.theme,
        params.interests
      );

      if (page === 'cover') {
        setStory({ ...story, cover: { ...story.cover, image_prompt: newPrompt } });
      } else {
        const updatedPages = story.pages.map(p => 
          p.page === page ? { ...p, image_prompt: newPrompt } : p
        );
        setStory({ ...story, pages: updatedPages });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkGenerateForPair = async (pairId: string) => {
    if (bulkGenerating) return;
    setBulkGenerating(true);
    try {
      const [p1Num, p2Num] = pairId.split('-').map(Number);
      const p1 = story.pages.find(p => p.page === p1Num);
      const p2 = story.pages.find(p => p.page === p2Num);
      
      if (!p1 || !p2) return;

      const combinedPrompt = `A continuous double-page spread illustration for a children's book. 
      Left side (Page ${p1Num}): ${p1?.image_prompt || ''}. 
      Right side (Page ${p2Num}): ${p2?.image_prompt || ''}. 
      The scene must be one seamless, cohesive image across both pages. 
      Main character must be 100% consistent.`;

      const combinedText = `${formatStoryText(p1.text, params.childName, false)}\n\n${formatStoryText(p2.text, params.childName, false)}`;
      const result = await generateIllustration(combinedPrompt, "16:9", character3D || undefined, combinedText, params.font, params.color, false, params.childName);
      
      if (result) {
        const { left, right } = await splitImage(result);
        setPageImages(prev => ({
          ...prev,
          [p1Num]: left,
          [p2Num]: right
        }));
      }
    } catch (error) {
      console.error("Error generating pair:", error);
    } finally {
      setBulkGenerating(false);
    }
  };

  const handleBulkGenerate = async (retryOnlyErrors = false) => {
    if (!story) return;

    if (generationMode === 'double' && story.pages.length % 2 !== 0) {
      alert(`Số lượng trang hiện tại là số lẻ (${story.pages.length}). Chế độ Double Spread yêu cầu số trang chẵn để tạo theo cặp (1-2, 3-4...). Vui lòng điều chỉnh số trang.`);
      return;
    }

    setBulkGenerating(true);
    const pagesToGenerate: (number | 'cover' | string)[] = [];
    
    if (retryOnlyErrors) {
      const failedPages = bulkResults.filter(r => !r.success).map(r => r.page);
      pagesToGenerate.push(...failedPages);
    } else {
      pagesToGenerate.push('cover');
      if (generationMode === 'classic') {
        story.pages.forEach(p => pagesToGenerate.push(p.page));
      } else {
        for (let i = 0; i < story.pages.length; i += 2) {
          const p1 = story.pages[i].page;
          const p2 = story.pages[i+1]?.page;
          if (p2) {
            pagesToGenerate.push(`${p1}-${p2}`);
          } else {
            pagesToGenerate.push(p1);
          }
        }
      }
    }

    setBulkProgress({ current: 0, total: pagesToGenerate.length });
    // If not retrying, reset results. If retrying, we'll update existing ones.
    if (!retryOnlyErrors) {
      setBulkResults(pagesToGenerate.map(p => ({ page: p, success: false })));
    }

    for (let i = 0; i < pagesToGenerate.length; i++) {
      const page = pagesToGenerate[i];
      setBulkProgress(prev => ({ ...prev, current: i + 1 }));
      
      // Skip if already has image and not retrying
      const isAlreadyGenerated = typeof page === 'string' && page.includes('-') 
        ? page.split('-').every(p => pageImages[Number(p)])
        : (page === 'cover' ? coverImage : pageImages[page as number]);

      if (!retryOnlyErrors && isAlreadyGenerated) {
        setBulkResults(prev => prev.map(r => r.page === page ? { ...r, success: true } : r));
        continue;
      }

      try {
        let illustration: string | null = null;
        
        if (typeof page === 'string' && page.includes('-')) {
          // Double spread
          const [p1Num, p2Num] = page.split('-').map(Number);
          const page1 = story.pages.find(p => p.page === p1Num);
          const page2 = story.pages.find(p => p.page === p2Num);
          
          if (page1 && page2) {
            const combinedPrompt = `Double spread children's book illustration. 
            Left side: ${page1?.image_prompt || ''}. 
            Right side: ${page2?.image_prompt || ''}. 
            CRITICAL: This is ONE continuous, seamless magical landscape connecting both sides. 
            The character ${params.childName} should be positioned naturally within this wide scene. 
            High quality, immersive, cinematic wide shot.`;
            
            const combinedText = `${formatStoryText(page1.text, params.childName, false)}\n\n${formatStoryText(page2.text, params.childName, false)}`;
            
            // Generate as a wide image (16:9) for double spread
            illustration = await generateIllustration(combinedPrompt, "16:9", character3D || undefined, combinedText, params.font, params.color, false, params.childName);
            
            if (illustration) {
              const { left, right } = await splitImage(illustration);
              setPageImages(prev => ({ ...prev, [p1Num]: left, [p2Num]: right }));
            }
          }
        } else {
          // Classic or single page
          const pageNum = page === 'cover' ? 'cover' : Number(page);
          const prompt = pageNum === 'cover' ? (story?.cover?.image_prompt || '') : (story?.pages?.find(p => p.page === pageNum)?.image_prompt || '');
          const textToOverlay = pageNum === 'cover' ? (story?.title || '') : formatStoryText(story?.pages?.find(p => p.page === pageNum)?.text || '', params.childName, false);
          
          illustration = await generateIllustration(prompt, getAspectRatio(), character3D || undefined, textToOverlay, params.font, params.color, pageNum === 'cover', params.childName);
          
          if (illustration) {
            if (pageNum === 'cover') setCoverImage(illustration);
            else setPageImages(prev => ({ ...prev, [pageNum]: illustration }));
          }
        }
        
        if (illustration) {
          setBulkResults(prev => prev.map(r => r.page === page ? { ...r, success: true } : r));
        } else {
          setBulkResults(prev => prev.map(r => r.page === page ? { ...r, success: false } : r));
        }
      } catch (error) {
        console.error(error);
        setBulkResults(prev => prev.map(r => r.page === page ? { ...r, success: false } : r));
      }
    }
    setBulkGenerating(false);
  };

  const handleGeneratePageImage = async (page: number | 'cover' | string, prompt: string) => {
    if (page === 'cover') setImageLoading(true);
    else setCharLoading(true);

    try {
      const textToOverlay = page === 'cover' ? (story?.title || '') : formatStoryText(story?.pages?.find(p => p.page === page)?.text || '', params.childName, false);
      const illustration = await generateIllustration(prompt, getAspectRatio(), character3D || undefined, textToOverlay, params.font, params.color, page === 'cover', params.childName);
      
      if (illustration) {
        if (page === 'cover') {
          setCoverImage(illustration);
        } else {
          setPageImages(prev => ({ ...prev, [page]: illustration }));
        }
      } else {
        alert("Không thể tạo hình ảnh lúc này (có thể do hết hạn mức API). Bạn có thể bấm 'Lưu dự án' để lưu lại nội dung và quay lại sau.");
      }
    } catch (error) {
      console.error(error);
      alert("Đã có lỗi xảy ra khi tạo hình ảnh. Vui lòng thử lại hoặc lưu dự án để tiếp tục sau.");
    } finally {
      setImageLoading(false);
      setCharLoading(false);
    }
  };

  const saveToGoogleSheets = async () => {
    const scriptUrl = import.meta.env.VITE_GOOGLE_SCRIPT_URL;
    if (!scriptUrl) {
      alert("Vui lòng cấu hình VITE_GOOGLE_SCRIPT_URL trong môi trường.");
      return;
    }

    if (!story && !character3D && !uploadedImage && !charName) {
      alert("Vui lòng tạo nội dung hoặc tải ảnh lên trước khi lưu.");
      return;
    }
    
    setSaveStatus('saving');
    try {
      const id = currentProjectId || (typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36));
      const projectData = {
        action: 'save',
        id: id,
        title: story?.title || charName || "Untitled Project",
        child_name: params.childName || charName,
        age: activeTab === 'character' ? charAge : params.age,
        interests: params.interests,
        theme: params.theme,
        story_content: story ? JSON.stringify(story) : null,
        cover_image: coverImage,
        page_images: JSON.stringify(pageImages),
        character_3d: character3D,
        original_image_url: uploadedImage,
        gender: charGender,
        eye_color: charEyeColor,
        sku: charSku,
        order_id: charOrderId,
        char_type: charType,
        pet_type: petType,
        pet_breed: petBreed,
        object_type: objectType,
        object_description: objectDescription,
        key_prompt: params.keyPrompt,
        font: params.font,
        color: params.color,
        text_positions: JSON.stringify(textPositions),
        text_bg_opacity: textBgOpacity,
        dimensions: JSON.stringify(dimensions)
      };

      // Use text/plain to avoid CORS preflight issues with Google Apps Script
      await fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(projectData)
      });
      
      // Since no-cors doesn't allow reading the response, we assume success if no error was thrown
      if (!currentProjectId) {
        setCurrentProjectId(id);
      }
      setSaveStatus('success');
      
      // Refresh projects after a short delay to allow Google Sheets to process
      setTimeout(() => {
        fetchProjects();
        setSaveStatus('idle');
      }, 2000);
    } catch (err) {
      console.error('Error saving to Google Sheets:', err);
      setSaveStatus('error');
    }
  };


  return (
    <>
      <div className="flex h-screen bg-stone-50 font-sans selection:bg-olive-100 overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        "bg-white border-r border-stone-200 flex flex-col z-20 transition-all duration-300 relative",
        isSidebarCollapsed ? "w-20" : "w-72"
      )}>
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3 top-24 w-6 h-6 bg-white border border-stone-200 rounded-full flex items-center justify-center text-stone-400 hover:text-olive-600 shadow-sm z-30 transition-all"
        >
          <ChevronRight className={cn("w-4 h-4 transition-transform", isSidebarCollapsed ? "" : "rotate-180")} />
        </button>

        <div className={cn("p-8", isSidebarCollapsed && "px-4")}>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-olive-700 rounded-xl flex-shrink-0 flex items-center justify-center text-white shadow-lg shadow-olive-900/20">
              <Sparkles className="w-6 h-6" />
            </div>
            {!isSidebarCollapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h1 className="text-xl font-bold text-stone-800 tracking-tight leading-none">AI STUDIO</h1>
                <span className="text-[10px] font-bold text-olive-600 uppercase tracking-widest">Professional Tool</span>
              </motion.div>
            )}
          </div>

          <nav className="space-y-1">
            <button
              onClick={resetProject}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all group mb-4 bg-olive-50 text-olive-700 hover:bg-olive-100",
                isSidebarCollapsed && "justify-center px-0"
              )}
              title="Dự án mới"
            >
              <PlusCircle className={cn("w-5 h-5 flex-shrink-0 text-olive-600")} />
              {!isSidebarCollapsed && <span>Dự án mới</span>}
            </button>

            <button
              onClick={() => setActiveTab('projects')}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group",
                activeTab === 'projects' ? "bg-olive-700 text-white shadow-md" : "text-stone-500 hover:bg-stone-50 hover:text-stone-800",
                isSidebarCollapsed && "justify-center px-0"
              )}
              title="Dashboard"
            >
              <LayoutDashboard className={cn("w-5 h-5 flex-shrink-0", activeTab === 'projects' ? "text-white" : "text-stone-400 group-hover:text-olive-600")} />
              {!isSidebarCollapsed && <span>Dashboard</span>}
            </button>
            <button
              onClick={() => setActiveTab('story')}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group",
                activeTab === 'story' ? "bg-olive-700 text-white shadow-md" : "text-stone-500 hover:bg-stone-50 hover:text-stone-800",
                isSidebarCollapsed && "justify-center px-0"
              )}
              title="Viết Truyện"
            >
              <BookOpen className={cn("w-5 h-5 flex-shrink-0", activeTab === 'story' ? "text-white" : "text-stone-400 group-hover:text-olive-600")} />
              {!isSidebarCollapsed && <span>Viết Truyện</span>}
            </button>
            <button
              onClick={() => setActiveTab('character')}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group",
                activeTab === 'character' ? "bg-olive-700 text-white shadow-md" : "text-stone-500 hover:bg-stone-50 hover:text-stone-800",
                isSidebarCollapsed && "justify-center px-0"
              )}
              title="Photo 3D"
            >
              <User className={cn("w-5 h-5 flex-shrink-0", activeTab === 'character' ? "text-white" : "text-stone-400 group-hover:text-olive-600")} />
              {!isSidebarCollapsed && <span>Photo 3D</span>}
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group",
                activeTab === 'upload' ? "bg-olive-700 text-white shadow-md" : "text-stone-500 hover:bg-stone-50 hover:text-stone-800",
                isSidebarCollapsed && "justify-center px-0"
              )}
              title="Upload Sách"
            >
              <Upload className={cn("w-5 h-5 flex-shrink-0", activeTab === 'upload' ? "text-white" : "text-stone-400 group-hover:text-olive-600")} />
              {!isSidebarCollapsed && <span>Upload Sách</span>}
            </button>
          </nav>
        </div>

        <div className={cn("mt-auto p-8 border-t border-stone-100", isSidebarCollapsed && "px-4")}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-stone-100 border border-stone-200 flex-shrink-0 flex items-center justify-center text-stone-500 font-bold">
              {charName && charName.length > 0 ? charName.charAt(0).toUpperCase() : 'U'}
            </div>
            {!isSidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-stone-800 truncate">{charName || 'User Account'}</p>
                <p className="text-[10px] text-stone-400 uppercase font-bold tracking-tighter">Premium Member</p>
              </div>
            )}
            {!isSidebarCollapsed && <Settings className="w-4 h-4 text-stone-300 hover:text-stone-500 cursor-pointer transition-colors" />}
          </div>
          <button className={cn(
            "w-full flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-stone-400 hover:text-red-500 hover:bg-red-50 transition-all",
            isSidebarCollapsed ? "justify-center px-0" : "justify-center"
          )}>
            <LogOut className="w-4 h-4" />
            {!isSidebarCollapsed && "Đăng xuất"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-stone-200 flex items-center justify-between px-10 z-10">
          <div className="flex items-center gap-2 text-stone-400 text-sm font-medium">
            <span>Ứng dụng</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-stone-800 font-bold">
              {activeTab === 'story' ? 'Viết Truyện' : activeTab === 'character' ? 'Photo 3D' : 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={saveToGoogleSheets}
              disabled={(!story && !character3D && !uploadedImage && !charName) || saveStatus === 'saving'}
              className={cn(
                "px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all",
                saveStatus === 'success' ? "bg-green-100 text-green-700" : "bg-olive-700 text-white hover:bg-olive-800 shadow-lg shadow-olive-900/20 disabled:bg-stone-200 disabled:shadow-none"
              )}
            >
              {saveStatus === 'saving' ? <Loader2 className="w-4 h-4 animate-spin" /> : saveStatus === 'success' ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saveStatus === 'saving' ? 'Đang lưu...' : saveStatus === 'success' ? 'Đã lưu' : 'Lưu dự án'}
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-stone-50/50">
          <AnimatePresence mode="wait">
            {activeTab === 'projects' ? (
              <motion.div
                key="projects-dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-serif font-bold text-stone-800">Dashboard Quản Lý</h2>
                    <p className="text-stone-500 mt-1">Quản lý và xem lại tất cả các tác phẩm đã tạo.</p>
                  </div>
                  <div className="bg-white px-4 py-2 rounded-xl border border-stone-200 text-sm font-bold text-stone-600">
                    Tổng số: {projects.length} dự án
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                  <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
                    <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Tổng dự án</p>
                    <p className="text-3xl font-serif font-bold text-stone-800">{projects.length}</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
                    <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Truyện đã viết</p>
                    <p className="text-3xl font-serif font-bold text-stone-800">{projects.filter(p => p.story_content).length}</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
                    <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Nhân vật Photo 3D</p>
                    <p className="text-3xl font-serif font-bold text-stone-800">{projects.filter(p => p.character_3d_url).length}</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
                  {projects.length === 0 ? (
                    <div className="py-20 text-center">
                      <FolderOpen className="w-16 h-16 text-stone-200 mx-auto mb-4" />
                      <p className="text-stone-400 italic">Chưa có dự án nào được lưu.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-stone-50/50 border-b border-stone-200">
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-400 uppercase tracking-widest">IMG</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-400 uppercase tracking-widest">Id Order</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-400 uppercase tracking-widest">Mã SKU</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-400 uppercase tracking-widest">Tên Nhân Vật</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-400 uppercase tracking-widest">Loại</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-400 uppercase tracking-widest">Ngày Tạo</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-stone-400 uppercase tracking-widest text-right">Hành Động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {projects.map((project) => (
                            <tr key={project.id} className="hover:bg-stone-50/50 transition-colors group">
                              <td className="px-6 py-4">
                                {project.character_3d_url ? (
                                  <div 
                                    className="w-12 h-12 rounded-lg bg-stone-100 border border-stone-200 overflow-hidden cursor-pointer hover:ring-2 hover:ring-olive-500 transition-all shadow-sm"
                                    onClick={() => setSelectedImageInfo({ url: getSafeImageUrl(project.character_3d_url), type: 'character' })}
                                  >
                                    <img 
                                      src={getSafeImageUrl(project.character_3d_url)} 
                                      alt="" 
                                      className="w-full h-full object-cover" 
                                      referrerPolicy="no-referrer"
                                      onError={(e) => {
                                        console.error("Failed to load image:", project.character_3d_url);
                                        e.currentTarget.src = "https://placehold.co/100x100?text=Error";
                                      }}
                                    />
                                  </div>
                                ) : (
                                  <div className="w-12 h-12 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center text-stone-300">
                                    <ImageIcon className="w-5 h-5" />
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4 text-sm font-bold text-stone-700">{project.order_id || '-'}</td>
                              <td className="px-6 py-4 text-sm text-stone-500">{project.sku || '-'}</td>
                              <td className="px-6 py-4 text-sm font-semibold text-stone-800">{project.child_name}</td>
                              <td className="px-6 py-4">
                                <span className="text-[10px] font-bold text-olive-600 uppercase tracking-widest bg-olive-50 px-2 py-1 rounded">
                                  {project.char_type || 'Người'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-xs text-stone-400">
                                {new Date(project.created_at).toLocaleDateString('vi-VN')}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => loadProject(project)}
                                    className="px-4 py-2 bg-olive-700 text-white text-xs font-bold rounded-lg hover:bg-olive-800 transition-all shadow-sm flex items-center gap-2"
                                  >
                                    <BookOpen className="w-3.5 h-3.5" />
                                    Xem & Thiết lập
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteProject(project.id);
                                    }}
                                    className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : activeTab === 'upload' ? (
              <motion.div
                key="upload-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="text-center space-y-4">
                  <h2 className="text-3xl font-serif font-bold text-stone-800">Xem Sách Từ File</h2>
                  <p className="text-stone-500">Tải lên file JSON dự án đã lưu để xem lại nội dung sách.</p>
                </div>

                <div className="bg-white rounded-3xl p-12 shadow-sm border border-stone-200 border-dashed flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center">
                    <Upload className="w-12 h-12 text-stone-300" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-stone-700">Chọn file dự án</h3>
                    <p className="text-sm text-stone-400">Kéo thả hoặc click để chọn file .json</p>
                  </div>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleBookUpload}
                    className="hidden"
                    id="book-upload"
                  />
                  <label
                    htmlFor="book-upload"
                    className="px-8 py-3 bg-olive-700 text-white rounded-xl font-bold hover:bg-olive-800 transition-all cursor-pointer shadow-lg shadow-olive-900/20"
                  >
                    Tải file lên
                  </label>
                </div>

                {uploadedBook && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-3xl p-8 shadow-xl border border-stone-200 space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-2xl font-serif font-bold text-stone-800">{uploadedBook.title}</h3>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setStory(uploadedBook);
                            setPageImages(uploadedPageImages);
                            setCoverImage(uploadedCoverImage);
                            setPreviewPage(0);
                            setIsPreviewOpen(true);
                          }}
                          className="px-6 py-2 bg-olive-700 text-white rounded-xl font-bold hover:bg-olive-800 transition-all shadow-md flex items-center gap-2"
                        >
                          <Book className="w-4 h-4" />
                          Xem trước
                        </button>
                        <button
                          onClick={() => {
                            setStory(uploadedBook);
                            setPageImages(uploadedPageImages);
                            setCoverImage(uploadedCoverImage);
                            setActiveTab('story');
                          }}
                          className="px-6 py-2 bg-stone-800 text-white rounded-xl font-bold hover:bg-black transition-all"
                        >
                          Mở trong trình biên tập
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {uploadedCoverImage && (
                        <div className="aspect-[3/4] rounded-xl overflow-hidden border border-stone-100 shadow-sm">
                          <img src={uploadedCoverImage} alt="Cover" className="w-full h-full object-cover" />
                        </div>
                      )}
                      {Object.values(uploadedPageImages).filter(Boolean).slice(0, 3).map((img, i) => (
                        <div key={i} className="aspect-[3/4] rounded-xl overflow-hidden border border-stone-100 shadow-sm">
                          <img src={img!} alt={`Page ${i+1}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ) : activeTab === 'story' ? (
              <motion.div
                key="story-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-7xl mx-auto space-y-8"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-3xl font-serif font-bold text-stone-800">Viết Truyện Cho Bé</h2>
                    <p className="text-stone-500 text-sm">Sáng tạo những câu chuyện kỳ diệu cùng AI</p>
                  </div>
                  <button
                    onClick={() => setIsModalHidden(!isModalHidden)}
                    className="p-2 bg-white border border-stone-200 rounded-xl text-stone-400 hover:text-olive-600 hover:border-olive-200 transition-all shadow-sm"
                    title={isModalHidden ? "Hiện bảng điều khiển" : "Ẩn bảng điều khiển"}
                  >
                    {isModalHidden ? <ChevronRight className="w-5 h-5 rotate-90" /> : <ChevronRight className="w-5 h-5 -rotate-90" />}
                  </button>
                </div>

                <AnimatePresence>
                  {!isModalHidden && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      {/* Horizontal Config Card */}
                      <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200">
                        {/* Mode Toggle */}
                        <div className="flex items-center gap-4 mb-6">
                          <button
                            type="button"
                            onClick={() => setIsManualMode(false)}
                            className={cn(
                              "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                              !isManualMode ? "bg-olive-700 text-white shadow-md" : "bg-stone-100 text-stone-500 hover:bg-stone-200"
                            )}
                          >
                            <BrainCircuit className="w-4 h-4" />
                            Tự động tạo (AI)
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsManualMode(true)}
                            className={cn(
                              "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                              isManualMode ? "bg-olive-700 text-white shadow-md" : "bg-stone-100 text-stone-500 hover:bg-stone-200"
                            )}
                          >
                            <FileText className="w-4 h-4" />
                            Nhập nội dung tay
                          </button>
                        </div>

                        {isManualMode ? (
                          <div className="space-y-6">
                            <div className="p-6 bg-olive-50/50 rounded-3xl border border-olive-100 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="text-xs font-bold text-olive-700 uppercase tracking-widest flex items-center gap-2">
                                  <Info className="w-4 h-4" />
                                  Định dạng nhập nội dung
                                </h4>
                                <div className="text-[10px] text-olive-600 font-serif italic">
                                  Vui lòng tuân thủ cấu trúc bên dưới để hệ thống nhận diện đúng.
                                </div>
                              </div>
                              <div className="bg-white/80 p-4 rounded-xl border border-olive-100 font-mono text-[10px] text-stone-600 leading-relaxed overflow-x-auto">
                                <pre>{`[
  {
    "page": 0,
    "type": "cover",
    "text": "Tên truyện",
    "image_prompt": "Mô tả ảnh bìa"
  },
  {
    "page": 1,
    "type": "page",
    "text": "Nội dung trang 1",
    "image_prompt": "Mô tả ảnh trang 1"
  },
  {
    "page": 2,
    "type": "page",
    "text": "Nội dung trang 2",
    "image_prompt": "Mô tả ảnh trang 2"
  }
]`}</pre>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Nội dung truyện chi tiết</label>
                              <textarea
                                required
                                placeholder="Dán nội dung JSON truyện của bạn vào đây theo đúng định dạng..."
                                className="w-full h-[400px] px-6 py-4 rounded-3xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all text-sm font-mono leading-relaxed resize-none"
                                value={manualStoryInput}
                                onChange={(e) => setManualStoryInput(e.target.value)}
                              />
                            </div>

                            <div className="flex justify-center">
                              <button
                                onClick={handleGenerate}
                                disabled={loading || !manualStoryInput.trim()}
                                className="px-12 py-4 bg-olive-700 text-white rounded-2xl font-bold hover:bg-olive-800 transition-all shadow-xl shadow-olive-900/20 flex items-center gap-3 disabled:bg-stone-300 disabled:shadow-none"
                              >
                                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
                                {loading ? 'Đang xử lý...' : 'Bắt đầu tạo truyện'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col lg:flex-row gap-8 items-start">
                            {/* Character Reference (Compact) */}
                            {character3D && (
                              <div className="w-full lg:w-32 flex-shrink-0">
                                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">Nhân vật mẫu</label>
                                <div 
                                  className="aspect-square rounded-2xl bg-stone-50 border border-stone-100 overflow-hidden cursor-pointer hover:ring-2 hover:ring-olive-500 transition-all"
                                  onClick={() => setSelectedImageInfo({ url: character3D, type: 'character' })}
                                >
                                  <img src={character3D} alt="Reference" className="w-full h-full object-contain" />
                                </div>
                              </div>
                            )}

                            {/* Form Grid */}
                            <form onSubmit={handleGenerate} className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {/* Column 1: Basic Information */}
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Tên Của Bé</label>
                            <input
                              type="text"
                              required
                              placeholder="Ví dụ: Bảo Nam"
                              className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all text-sm"
                              value={params.childName}
                              onChange={(e) => setParams({ ...params, childName: e.target.value })}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Độ Tuổi: {params.age}</label>
                            <input
                              type="range"
                              min="1"
                              max="12"
                              className="w-full h-1.5 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-olive-600"
                              value={params.age}
                              onChange={(e) => setParams({ ...params, age: parseInt(e.target.value) })}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Số Trang</label>
                            <input
                              type="number"
                              min="1"
                              className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all text-sm"
                              value={params.pageCount}
                              onChange={(e) => setParams({ ...params, pageCount: parseInt(e.target.value) })}
                            />
                          </div>
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Chủ Đề</label>
                              <button 
                                type="button"
                                onClick={() => setIsAddingTheme(true)}
                                className="p-1 text-olive-600 hover:bg-olive-50 rounded-lg transition-all"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <select
                              className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all bg-white text-sm"
                              value={params.theme}
                              onChange={(e) => setParams({ ...params, theme: e.target.value })}
                            >
                              <option value="Khu Rừng Kỳ Diệu">Khu Rừng</option>
                              <option value="Phiêu Lưu Vũ Trụ">Vũ Trụ</option>
                              <option value="Vương Quốc Dưới Nước">Dưới Nước</option>
                              <option value="Thế Giới Khủng Long">Khủng Long</option>
                              <option value="Huấn Luyện Siêu Anh Hùng">Siêu Nhân</option>
                              <option value="Lâu Đài Cổ Tích">Cổ Tích</option>
                              {customThemes.map((t, i) => (
                                <option key={i} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                          <div className="col-span-2 grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Phông Chữ</label>
                              <select
                                className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all bg-white text-sm"
                                value={params.font}
                                onChange={(e) => setParams({ ...params, font: e.target.value })}
                              >
                                <option value="Disney Style">Disney Style</option>
                                <option value="Comic Sans MS">Comic Sans</option>
                                <option value="Arial">Arial</option>
                                <option value="Georgia">Georgia</option>
                                <option value="Verdana">Verdana</option>
                                <option value="Courier New">Monospace</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Màu Chữ</label>
                              <select
                                className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all bg-white text-sm"
                                value={params.color}
                                onChange={(e) => setParams({ ...params, color: e.target.value })}
                              >
                                <option value="White">Trắng (White)</option>
                                <option value="Black">Đen (Black)</option>
                              </select>
                            </div>
                          </div>
                          <div className="col-span-2">
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Ngôn Ngữ</label>
                            <select
                              className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all bg-white text-sm"
                              value={params.language}
                              onChange={(e) => setParams({ ...params, language: e.target.value })}
                            >
                              <option value="Tiếng Việt">Tiếng Việt</option>
                              <option value="Tiếng Anh">Tiếng Anh</option>
                              <option value="Tiếng Nhật">Tiếng Nhật</option>
                              <option value="Tiếng Pháp">Tiếng Pháp</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Column 2-3: Style & Customization (Spanning 2 columns) */}
                      <div className="lg:col-span-2 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Rộng (in)</label>
                            <input
                              type="number"
                              step="0.1"
                              className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all text-sm"
                              value={dimensions.width}
                              onChange={(e) => setDimensions({ ...dimensions, width: parseFloat(e.target.value) })}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Cao (in)</label>
                            <input
                              type="number"
                              step="0.1"
                              className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all text-sm"
                              value={dimensions.height}
                              onChange={(e) => setDimensions({ ...dimensions, height: parseFloat(e.target.value) })}
                            />
                          </div>
                        </div>

                        <div className="p-6 bg-stone-50 rounded-3xl border border-stone-200 flex flex-col space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-stone-100">
                              <BookOpen className="w-5 h-5 text-olive-600" />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-widest">Kích thước trang</h4>
                              <p className="text-[10px] text-stone-400 font-serif italic">Chọn mẫu khổ giấy có sẵn.</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 gap-2 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar">
                            {['Book Sizes', 'Additional Sizes'].map(category => (
                              <div key={category} className="space-y-1">
                                <div className="text-[9px] font-bold text-stone-400 uppercase tracking-widest px-1 mt-2">{category === 'Book Sizes' ? '📚 Book Sizes' : '📄 Additional Sizes'}</div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {BOOK_SIZES.filter(s => s.category === category).map(size => (
                                    <button 
                                      key={size.name}
                                      type="button"
                                      onClick={() => setDimensions({ width: size.width, height: size.height })}
                                      className={cn(
                                        "px-2 py-1.5 rounded-lg text-[9px] font-bold transition-all text-left flex flex-col",
                                        dimensions.width === size.width && dimensions.height === size.height 
                                          ? "bg-stone-800 text-white shadow-md" 
                                          : "bg-white text-stone-500 border border-stone-100 hover:border-stone-300"
                                      )}
                                    >
                                      <span className="truncate">{size.name}</span>
                                      <span className={cn("text-[8px] opacity-60", dimensions.width === size.width && dimensions.height === size.height ? "text-white" : "text-stone-400")}>
                                        {size.width}x{size.height} in
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Column 4: Content & Action */}
                      <div className="space-y-4 flex flex-col">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Sở Thích</label>
                            <textarea
                              placeholder="Ví dụ: khủng long, mèo..."
                              className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all h-[80px] resize-none text-sm"
                              value={params.interests}
                              onChange={(e) => setParams({ ...params, interests: e.target.value })}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Key Gợi Ý</label>
                            <textarea
                              placeholder="Cốt truyện chính..."
                              className="w-full px-4 py-2 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all h-[80px] resize-none text-sm"
                              value={params.keyPrompt}
                              onChange={(e) => setParams({ ...params, keyPrompt: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className="mt-auto pt-4 space-y-4">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id="textOverlay"
                              className="w-4 h-4 rounded border-stone-300 text-olive-600 focus:ring-olive-500"
                              checked={enableTextOverlay}
                              onChange={(e) => setEnableTextOverlay(e.target.checked)}
                            />
                            <label htmlFor="textOverlay" className="text-[10px] font-bold text-stone-400 uppercase tracking-widest cursor-pointer">Chèn chữ vào ảnh</label>
                          </div>
                          <button
                            type="submit"
                            disabled={loading}
                            className={cn(
                              "w-full py-3.5 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 shadow-lg",
                              loading ? "bg-stone-300 cursor-not-allowed shadow-none" : "bg-olive-700 hover:bg-olive-800 shadow-olive-900/20 active:scale-[0.98]"
                            )}
                          >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            {loading ? 'Đang xử lý...' : 'Tạo Câu Chuyện'}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

                {/* Results Area */}
                <div className="min-h-[600px]">
                  <AnimatePresence mode="wait">
                    {!story && !loading ? (
                      <div className="h-[500px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-stone-200 border-dashed">
                        <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mb-6">
                          <BookOpen className="w-10 h-10 text-stone-200" />
                        </div>
                        <h3 className="text-xl font-serif font-bold text-stone-400">Khởi tạo tác phẩm mới</h3>
                        <p className="text-stone-300 text-sm mt-2 max-w-xs">Điền thông tin phía trên để bắt đầu tạo nội dung cho bé.</p>
                      </div>
                    ) : loading ? (
                      <div className="h-[500px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl shadow-sm border border-stone-200">
                        <div className="relative">
                          <Loader2 className="w-16 h-16 text-olive-600 animate-spin" />
                          <Sparkles className="w-6 h-6 text-olive-400 absolute -top-2 -right-2 animate-pulse" />
                        </div>
                        <p className="mt-6 font-serif text-stone-600 italic text-lg">Đang khởi tạo nội dung truyện...</p>
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col lg:flex-row gap-8 items-start"
                      >
                        {/* Left: Vertical Page Navigation */}
                        <div className="w-full lg:w-48 flex-shrink-0 space-y-4">
                          <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2 px-2">Danh sách trang</label>
                            <button
                              onClick={() => setActivePage('cover')}
                              className={cn(
                                "w-full px-4 py-3 rounded-xl text-sm font-bold text-left transition-all flex items-center justify-between group",
                                activePage === 'cover' ? "bg-olive-700 text-white shadow-md" : "bg-white text-stone-500 border border-stone-200 hover:bg-stone-50"
                              )}
                            >
                              <span>Trang Bìa</span>
                              {coverImage && <CheckCircle className={cn("w-4 h-4", activePage === 'cover' ? "text-white" : "text-green-500")} />}
                            </button>
                            
                            {generationMode === 'classic' ? (
                              story.pages.map((page) => (
                                <button
                                  key={page.page}
                                  onClick={() => setActivePage(page.page)}
                                  className={cn(
                                    "w-full px-4 py-3 rounded-xl text-sm font-bold text-left transition-all flex items-center justify-between group",
                                    activePage === page.page ? "bg-olive-700 text-white shadow-md" : "bg-white text-stone-500 border border-stone-200 hover:bg-stone-50"
                                  )}
                                >
                                  <span>Trang {page.page}</span>
                                  {pageImages[page.page] && <CheckCircle className={cn("w-4 h-4", activePage === page.page ? "text-white" : "text-green-500")} />}
                                </button>
                              ))
                            ) : (
                              // Double Spread Pairs
                              Array.from({ length: Math.ceil(story.pages.length / 2) }).map((_, i) => {
                                const p1 = story.pages[i * 2].page;
                                const p2 = story.pages[i * 2 + 1]?.page;
                                const pairId = p2 ? `${p1}-${p2}` : `${p1}`;
                                const isGenerated = p2 ? (pageImages[p1] && pageImages[p2]) : pageImages[p1];
                                
                                return (
                                  <button
                                    key={pairId}
                                    onClick={() => setActivePage(pairId as any)}
                                    className={cn(
                                      "w-full px-4 py-3 rounded-xl text-sm font-bold text-left transition-all flex items-center justify-between group",
                                      activePage === pairId ? "bg-olive-700 text-white shadow-md" : "bg-white text-stone-500 border border-stone-200 hover:bg-stone-50"
                                    )}
                                  >
                                    <span>{p2 ? `Cặp ${p1}-${p2}` : `Trang ${p1}`}</span>
                                    {isGenerated && <CheckCircle className={cn("w-4 h-4", activePage === pairId ? "text-white" : "text-green-500")} />}
                                  </button>
                                );
                              })
                            )}
                          </div>

                          <div className="pt-4 border-t border-stone-200">
                            <div className="flex gap-2 mb-2">
                              <button
                                onClick={() => setGenerationMode('classic')}
                                className={cn(
                                  "flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all border",
                                  generationMode === 'classic' ? "bg-stone-800 text-white border-stone-800" : "bg-white text-stone-500 border-stone-200 hover:bg-stone-50"
                                )}
                              >
                                Classic
                              </button>
                              <button
                                onClick={() => setGenerationMode('double')}
                                className={cn(
                                  "flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all border",
                                  generationMode === 'double' ? "bg-stone-800 text-white border-stone-800" : "bg-white text-stone-500 border-stone-200 hover:bg-stone-50"
                                )}
                              >
                                Double Spread
                              </button>
                            </div>
                            <button
                              onClick={() => handleBulkGenerate()}
                              disabled={bulkGenerating}
                              className={cn(
                                "w-full py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm",
                                bulkGenerating ? "bg-stone-100 text-stone-400 cursor-not-allowed" : "bg-stone-800 text-white hover:bg-black"
                              )}
                            >
                              {bulkGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                              Tạo tất cả ảnh ({generationMode === 'classic' ? 'Classic' : 'Double'})
                            </button>
                            
                            {bulkResults.length > 0 && (
                              <div className="mt-4 p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold text-stone-500 uppercase">Tiến độ: {bulkProgress.current}/{bulkProgress.total}</span>
                                  {bulkResults.some(r => !r.success) && !bulkGenerating && (
                                    <button 
                                      onClick={() => handleBulkGenerate(true)}
                                      className="text-[10px] font-bold text-olive-600 hover:underline"
                                    >
                                      Thử lại lỗi
                                    </button>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {bulkResults.map((res, idx) => (
                                    <div 
                                      key={idx} 
                                      className={cn(
                                        "w-2 h-2 rounded-full",
                                        res.success ? "bg-green-500" : "bg-red-400"
                                      )}
                                      title={res.page === 'cover' ? "Bìa" : typeof res.page === 'string' ? `Cặp ${res.page}` : `Trang ${res.page}`}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right: Unified Content Area */}
                        <div className="flex-1 space-y-6">
                          {/* Unified Page Card */}
                          <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
                            <div className="flex items-center justify-between mb-6">
                              <h3 className="text-2xl font-serif font-bold text-stone-800">
                                {activePage === 'cover' ? (
                                  <input
                                    type="text"
                                    className="bg-transparent border-none outline-none focus:ring-1 focus:ring-olive-200 rounded px-1 w-full"
                                    value={story.title}
                                    onChange={(e) => updateStoryTitle(e.target.value)}
                                  />
                                ) : typeof activePage === 'string' && activePage.includes('-') ? (
                                  `Cặp Trang ${activePage}`
                                ) : (
                                  `Trang ${activePage}`
                                )}
                              </h3>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => setIsPreviewOpen(true)}
                                  className="flex items-center gap-2 px-4 py-2 bg-stone-100 text-stone-600 rounded-xl font-bold hover:bg-stone-200 transition-all"
                                  title="Xem trước sách"
                                >
                                  <Book className="w-4 h-4" />
                                  <span>Xem trước</span>
                                </button>
                                <button
                                  onClick={() => setIsImportModalOpen(true)}
                                  className="flex items-center gap-2 px-4 py-2 bg-stone-800 text-white rounded-xl font-bold hover:bg-black transition-all shadow-md"
                                  title="Nhập nội dung từ JSON"
                                >
                                  <FileText className="w-4 h-4" />
                                  <span>Nhập JSON</span>
                                </button>
                                <button
                                  onClick={downloadFullBookPDF}
                                  className="flex items-center gap-2 px-4 py-2 bg-stone-800 text-white rounded-xl font-bold hover:bg-black transition-all shadow-md"
                                  title="Tải full book PDF"
                                >
                                  <Download className="w-4 h-4" />
                                  <span>Tải PDF</span>
                                </button>
                                <button
                                  onClick={downloadProjectJSON}
                                  className="flex items-center gap-2 px-4 py-2 bg-olive-50 text-olive-700 border border-olive-200 rounded-xl font-bold hover:bg-olive-100 transition-all"
                                  title="Tải file JSON dự án"
                                >
                                  <FileJson className="w-4 h-4" />
                                  <span>Tải JSON</span>
                                </button>
                                <button
                                  onClick={saveToGoogleSheets}
                                  className="p-2 text-stone-400 hover:text-olive-600 hover:bg-olive-50 rounded-lg transition-all"
                                  title="Lưu dự án"
                                >
                                  <Save className="w-5 h-5" />
                                </button>
                              </div>
                            </div>

                            {/* Image Display Section */}
                            <div className={cn(
                              "w-full rounded-2xl overflow-hidden bg-stone-50 border border-stone-100 flex items-center justify-center relative shadow-inner mb-8",
                              (generationMode === 'double' || (typeof activePage === 'string' && activePage.includes('-'))) && activePage !== 'cover' ? "aspect-[16/9]" : "aspect-[8.5/11]"
                            )}>
                              {imageLoading || (charLoading && activePage !== 'cover') ? (
                                <div className="flex flex-col items-center gap-3">
                                  <Loader2 className="w-10 h-10 text-olive-400 animate-spin" />
                                  <span className="text-xs text-stone-400 font-serif italic">Đang vẽ minh họa...</span>
                                </div>
                              ) : (activePage === 'cover' ? coverImage : (typeof activePage === 'string' && activePage.includes('-') ? (pageImages[Number(activePage.split('-')[0])] || pageImages[Number(activePage.split('-')[1])]) : pageImages[activePage as number])) ? (
                                  <div className="flex w-full h-full">
                                    {(generationMode === 'double' || (typeof activePage === 'string' && activePage.includes('-'))) && activePage !== 'cover' ? (
                                      <>
                                        {/* Left Page */}
                                        <div className="flex-1 relative group border-r border-stone-200 cursor-zoom-in"
                                          onClick={() => {
                                            const p1 = typeof activePage === 'string' && activePage.includes('-') ? Number(activePage.split('-')[0]) : (Number(activePage) % 2 === 0 ? Number(activePage) - 1 : Number(activePage));
                                            setSelectedImageInfo({ url: getSafeImageUrl(pageImages[p1]!), type: 'story', page: p1 });
                                          }}
                                        >
                                          <img 
                                            src={getSafeImageUrl(pageImages[typeof activePage === 'string' && activePage.includes('-') ? Number(activePage.split('-')[0]) : (Number(activePage) % 2 === 0 ? Number(activePage) - 1 : Number(activePage))] || '')} 
                                            alt="Left Page" 
                                            className="w-full h-full object-cover" 
                                            referrerPolicy="no-referrer" 
                                          />
                                          <div className="absolute top-2 left-2 px-2 py-1 bg-black/50 text-white text-[10px] rounded font-bold">Trang {typeof activePage === 'string' && activePage.includes('-') ? activePage.split('-')[0] : (Number(activePage) % 2 === 0 ? Number(activePage) - 1 : Number(activePage))}</div>
                                        </div>
                                        {/* Right Page */}
                                        <div className="flex-1 relative group cursor-zoom-in"
                                          onClick={() => {
                                            const p2 = typeof activePage === 'string' && activePage.includes('-') ? Number(activePage.split('-')[1]) : (Number(activePage) % 2 === 0 ? Number(activePage) : Number(activePage) + 1);
                                            setSelectedImageInfo({ url: getSafeImageUrl(pageImages[p2]!), type: 'story', page: p2 });
                                          }}
                                        >
                                          <img 
                                            src={getSafeImageUrl(pageImages[typeof activePage === 'string' && activePage.includes('-') ? Number(activePage.split('-')[1]) : (Number(activePage) % 2 === 0 ? Number(activePage) : Number(activePage) + 1)] || '')} 
                                            alt="Right Page" 
                                            className="w-full h-full object-cover" 
                                            referrerPolicy="no-referrer" 
                                          />
                                          <div className="absolute top-2 right-2 px-2 py-1 bg-black/50 text-white text-[10px] rounded font-bold">Trang {typeof activePage === 'string' && activePage.includes('-') ? activePage.split('-')[1] : (Number(activePage) % 2 === 0 ? Number(activePage) : Number(activePage) + 1)}</div>
                                        </div>
                                        
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-4 pointer-events-none">
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              const pair = typeof activePage === 'string' && activePage.includes('-') ? activePage : `${Number(activePage) % 2 === 0 ? Number(activePage) - 1 : Number(activePage)}-${Number(activePage) % 2 === 0 ? Number(activePage) : Number(activePage) + 1}`;
                                              handleBulkGenerateForPair(pair);
                                            }}
                                            className="p-3 bg-white text-stone-800 rounded-full hover:bg-olive-50 transition-all pointer-events-auto"
                                            title="Tạo lại cả cặp trang"
                                          >
                                            <Wand2 className="w-6 h-6" />
                                          </button>
                                        </div>
                                      </>
                                    ) : (
                                      <div 
                                        className="relative group w-full h-full cursor-zoom-in"
                                        onClick={() => setSelectedImageInfo({ 
                                          url: getSafeImageUrl(activePage === 'cover' ? coverImage! : pageImages[activePage as number]!), 
                                          type: 'story', 
                                          page: activePage 
                                        })}
                                      >
                                        <img 
                                          src={getSafeImageUrl(activePage === 'cover' ? coverImage! : pageImages[activePage as number]!)} 
                                          alt="Illustration" 
                                          className="w-full h-full object-cover" 
                                          referrerPolicy="no-referrer" 
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-4 pointer-events-none">
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleGeneratePageImage(activePage, activePage === 'cover' ? (story?.cover?.image_prompt || '') : (story?.pages?.find(p => p.page === Number(activePage))?.image_prompt || ''));
                                            }}
                                            className="p-3 bg-white text-stone-800 rounded-full hover:bg-olive-50 transition-all pointer-events-auto"
                                            title="Tạo lại ảnh"
                                          >
                                            <Wand2 className="w-6 h-6" />
                                          </button>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              const url = activePage === 'cover' ? coverImage : pageImages[activePage as number];
                                              if (url) handleDownload(url, `page-${activePage}.png`);
                                            }}
                                            className="p-3 bg-white rounded-full text-stone-800 hover:scale-110 transition-all pointer-events-auto"
                                            title="Tải ảnh về"
                                          >
                                            <Download className="w-6 h-6" />
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                              ) : (
                                <div className="flex flex-col items-center gap-4 text-center p-12">
                                  <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center">
                                    <ImageIcon className="w-8 h-8 text-stone-300" />
                                  </div>
                                  <div>
                                    <p className="text-stone-400 font-serif italic">Chưa có hình ảnh minh họa cho trang này</p>
                                    <button
                                      onClick={() => handleGeneratePageImage(activePage, activePage === 'cover' ? (story?.cover?.image_prompt || '') : (story?.pages?.find(p => p.page === Number(activePage))?.image_prompt || ''))}
                                      className="mt-4 px-6 py-2.5 bg-olive-700 text-white rounded-xl font-bold hover:bg-olive-800 transition-all shadow-lg shadow-olive-900/10 flex items-center gap-2 mx-auto"
                                    >
                                      <Sparkles className="w-4 h-4" />
                                      Tạo ảnh ngay
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Bottom Section: Text and Prompt side-by-side */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                              {/* Text Content */}
                              <div className="space-y-3">
                                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Nội dung văn bản</label>
                                <div className="font-serif text-lg leading-relaxed text-stone-700 bg-stone-50/50 p-6 rounded-2xl border border-stone-100 min-h-[200px] flex flex-col">
                                  {activePage === 'cover' ? (
                                    <div className="flex flex-col items-center justify-center flex-1 text-center space-y-4">
                                      <BookOpen className="w-10 h-10 text-stone-200" />
                                      <p className="italic text-stone-500 text-sm">Đây là trang bìa của câu chuyện. Tiêu đề nằm ở phía trên.</p>
                                    </div>
                                  ) : typeof activePage === 'string' && activePage.includes('-') ? (
                                    <div className="grid grid-cols-2 gap-4 h-full">
                                      {activePage.split('-').map(pNum => {
                                        const p = story.pages.find(pg => pg.page === Number(pNum));
                                        return (
                                          <div key={pNum} className="space-y-2">
                                            <label className="text-[10px] font-bold text-stone-400 uppercase">Trang {pNum}</label>
                                            <textarea
                                              className="w-full bg-transparent border-none outline-none resize-none font-serif text-sm leading-relaxed text-stone-700 h-32"
                                              value={p?.text || ''}
                                              onChange={(e) => updatePageText(Number(pNum), e.target.value)}
                                              placeholder={`Nội dung trang ${pNum}...`}
                                              style={{ fontFamily: params.font === 'Disney Style' ? 'inherit' : params.font }}
                                            />
                                            <div className="prose prose-sm max-w-none" style={{ fontFamily: params.font === 'Disney Style' ? 'inherit' : params.font }}>
                                              <Markdown>{formatStoryText(p?.text || '', params.childName)}</Markdown>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="space-y-4">
                                      <textarea
                                        className="w-full bg-transparent border-none outline-none resize-none font-serif text-lg leading-relaxed text-stone-700 h-32"
                                        value={story.pages.find(p => p.page === activePage)?.text || ''}
                                        onChange={(e) => updatePageText(activePage as number, e.target.value)}
                                        placeholder="Nhập nội dung trang truyện tại đây..."
                                        style={{ fontFamily: params.font === 'Disney Style' ? 'inherit' : params.font }}
                                      />
                                      <div className="prose prose-stone max-w-none border-t border-stone-100 pt-4" style={{ fontFamily: params.font === 'Disney Style' ? 'inherit' : params.font }}>
                                        <Markdown>{formatStoryText(story.pages.find(p => p.page === activePage)?.text || '', params.childName)}</Markdown>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Prompt & Controls */}
                              <div className="space-y-4">
                                <div className="p-6 bg-olive-50/50 rounded-2xl border border-olive-100 space-y-4">
                                  <div className="flex items-center justify-between">
                                    <label className="block text-[10px] font-bold text-olive-600 uppercase tracking-widest">Prompt gợi ý cho AI</label>
                                    <div className="flex items-center gap-2">
                                      <button
                                        onClick={() => handleRegeneratePrompt(activePage)}
                                        disabled={loading}
                                        className="flex items-center gap-1 px-2 py-1 bg-olive-100 text-olive-700 rounded-lg text-[10px] font-bold hover:bg-olive-200 transition-all disabled:opacity-50"
                                      >
                                        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <BrainCircuit className="w-3 h-3" />}
                                        Chỉnh Prompt
                                      </button>
                                      <span className="text-[10px] text-stone-400 font-bold uppercase">English Prompt</span>
                                      <span className="text-[10px] font-bold text-stone-300">|</span>
                                      <span className="text-[10px] font-bold text-stone-400 uppercase">{dimensions.width}"x{dimensions.height}"</span>
                                    </div>
                                  </div>
                                  <p className="text-sm text-stone-500 italic leading-relaxed">
                                    {activePage === 'cover' ? (story?.cover?.image_prompt || '') : (
                                      typeof activePage === 'string' && activePage.includes('-') ? (
                                        `Cặp: ${story?.pages?.find(p => p.page === Number(activePage.split('-')[0]))?.image_prompt || ''} | ${story?.pages?.find(p => p.page === Number(activePage.split('-')[1]))?.image_prompt || ''}`
                                      ) : (story?.pages?.find(p => p.page === activePage)?.image_prompt || '')
                                    )}
                                  </p>
                                  <div className="pt-4 border-t border-olive-100">
                                    <button
                                      onClick={() => {
                                        if (typeof activePage === 'string' && activePage.includes('-')) {
                                          handleBulkGenerateForPair(activePage);
                                        } else {
                                          handleGeneratePageImage(activePage, activePage === 'cover' ? (story?.cover?.image_prompt || '') : (story?.pages?.find(p => p.page === Number(activePage))?.image_prompt || ''));
                                        }
                                      }}
                                      disabled={imageLoading || charLoading || bulkGenerating}
                                      className="w-full py-3 bg-olive-700 text-white rounded-xl font-bold hover:bg-olive-800 transition-all shadow-lg shadow-olive-900/10 flex items-center justify-center gap-2 disabled:bg-stone-300 disabled:shadow-none"
                                    >
                                      {imageLoading || charLoading || bulkGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                                      {imageLoading || charLoading || bulkGenerating ? 'Đang tạo...' : 'Làm mới ảnh trang này'}
                                    </button>
                                  </div>
                                </div>

                                <div className="flex justify-end gap-3">
                                  <button
                                    onClick={() => setIsImportModalOpen(true)}
                                    className="px-6 py-3 bg-stone-100 text-stone-700 rounded-xl font-bold hover:bg-stone-200 transition-all border border-stone-200 flex items-center gap-2"
                                  >
                                    <FileText className="w-4 h-4" />
                                    Nhập JSON
                                  </button>
                                  <button
                                    onClick={saveToGoogleSheets}
                                    className="px-6 py-3 bg-stone-800 text-white rounded-xl font-bold hover:bg-black transition-all shadow-lg flex items-center gap-2"
                                  >
                                    <Save className="w-4 h-4" />
                                    Lưu dự án
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : activeTab === 'character' ? (
              <motion.div
                key="character-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-serif font-bold text-stone-800">Photo 3D</h2>
                    <p className="text-stone-500 mt-1">Khởi tạo nhân vật chính 3D cho câu chuyện (Người, Thú cưng hoặc Vật thể).</p>
                  </div>
                </div>

                {/* Horizontal Form Card */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
                  <div className="flex flex-col lg:flex-row gap-8 items-start">
                    {/* Left: Upload Area - More compact */}
                    <div className="w-full lg:w-48 flex-shrink-0">
                      {!uploadedImage ? (
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={cn(
                            "border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all aspect-square bg-stone-50/50",
                            isDragging ? "border-olive-500 bg-olive-50" : "border-stone-200 hover:border-olive-400"
                          )}
                        >
                          <Upload className="w-8 h-8 text-stone-300 mb-2" />
                          <span className="text-stone-400 font-bold text-[10px] uppercase tracking-widest text-center leading-tight">Tải ảnh mẫu</span>
                          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                        </div>
                      ) : (
                        <div className="relative group aspect-square rounded-2xl overflow-hidden border border-stone-200 shadow-inner">
                          <img src={getSafeImageUrl(uploadedImage)} alt="Original" className="w-full h-full object-cover" />
                          <button
                            onClick={() => { setUploadedImage(null); setCharacter3D(null); }}
                            className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all text-white"
                          >
                            <Trash2 className="w-6 h-6" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Right: Horizontal Form Controls */}
                    <div className="flex-1 w-full space-y-6">
                      {/* Character Type Selector */}
                      <div className="flex gap-2 p-1 bg-stone-100 rounded-2xl w-fit">
                        {(['Person', 'Pet', 'Object'] as const).map((t) => (
                          <button
                            key={t}
                            onClick={() => setCharType(t)}
                            className={cn(
                              "px-6 py-2 rounded-xl text-xs font-bold transition-all",
                              charType === t ? "bg-white text-olive-700 shadow-sm" : "text-stone-500 hover:text-stone-800"
                            )}
                          >
                            {t === 'Person' ? 'Người' : t === 'Pet' ? 'Thú cưng' : 'Vật thể'}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Id Order</label>
                          <input
                            type="text"
                            placeholder="Mã đơn..."
                            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:border-transparent outline-none transition-all text-sm bg-stone-50/30 font-bold text-stone-700"
                            value={charOrderId}
                            onChange={(e) => setCharOrderId(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Mã SKU</label>
                          <input
                            type="text"
                            placeholder="SKU..."
                            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:border-transparent outline-none transition-all text-sm bg-stone-50/30 font-bold text-stone-700"
                            value={charSku}
                            onChange={(e) => setCharSku(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Tên {charType === 'Person' ? 'Nhân Vật' : charType === 'Pet' ? 'Thú Cưng' : 'Vật Thể'}</label>
                          <input
                            type="text"
                            placeholder="Nhập tên..."
                            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:border-transparent outline-none transition-all text-sm bg-stone-50/30"
                            value={charName}
                            onChange={(e) => setCharName(e.target.value)}
                          />
                        </div>

                        {charType === 'Person' && (
                          <>
                            <div className="space-y-1.5">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Giới Tính</label>
                              <div className="flex gap-1">
                                {['Boy', 'Girl'].map((g) => (
                                  <button
                                    key={g}
                                    type="button"
                                    onClick={() => setCharGender(g as any)}
                                    className={cn(
                                      "flex-1 py-2.5 rounded-xl border text-xs font-bold transition-all",
                                      charGender === g ? "bg-olive-700 text-white border-olive-700 shadow-sm" : "bg-white border-stone-200 text-stone-500 hover:bg-stone-50"
                                    )}
                                  >
                                    {g === 'Boy' ? 'Nam' : 'Nữ'}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Độ Tuổi</label>
                              <input
                                type="number"
                                min="1"
                                max="100"
                                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:border-transparent outline-none transition-all text-sm bg-stone-50/30"
                                value={charAge}
                                onChange={(e) => setCharAge(parseInt(e.target.value) || 1)}
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Màu Mắt</label>
                              <select
                                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:border-transparent outline-none transition-all bg-stone-50/30 text-sm"
                                value={charEyeColor}
                                onChange={(e) => setCharEyeColor(e.target.value)}
                              >
                                <option value="Nâu">Nâu</option>
                                <option value="Đen">Đen</option>
                                <option value="Xanh Lá">Xanh Lá</option>
                                <option value="Xanh Dương">Xanh Dương</option>
                                <option value="Xám">Xám</option>
                              </select>
                            </div>
                          </>
                        )}

                        {charType === 'Pet' && (
                          <>
                            <div className="space-y-1.5 lg:col-span-2">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Loại Thú Cưng</label>
                              <div className="grid grid-cols-3 gap-1">
                                {[
                                  { id: 'dog', label: '🐶 Chó' },
                                  { id: 'cat', label: '🐱 Mèo' },
                                  { id: 'rabbit', label: '🐰 Thỏ' },
                                  { id: 'hamster', label: '🐹 Hamster' },
                                  { id: 'bird', label: '🐦 Chim' },
                                  { id: 'fish', label: '🐠 Cá' }
                                ].map((p) => (
                                  <button
                                    key={p.id}
                                    onClick={() => setPetType(p.id)}
                                    className={cn(
                                      "px-2 py-1.5 rounded-xl border text-[10px] font-bold transition-all flex items-center justify-center gap-1",
                                      petType === p.id ? "bg-olive-700 text-white border-olive-700 shadow-sm" : "bg-white border-stone-200 text-stone-500 hover:bg-stone-50"
                                    )}
                                  >
                                    {p.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Giống/Loài</label>
                              <input
                                type="text"
                                placeholder="Ví dụ: Golden..."
                                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:border-transparent outline-none transition-all text-sm bg-stone-50/30"
                                value={petBreed}
                                onChange={(e) => setPetBreed(e.target.value)}
                              />
                            </div>
                          </>
                        )}

                        {charType === 'Object' && (
                          <>
                            <div className="space-y-1.5 lg:col-span-2">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Loại Vật Thể</label>
                              <div className="grid grid-cols-3 gap-1">
                                {[
                                  { id: 'plush', label: '🧸 Thú nhồi bông' },
                                  { id: 'car', label: '🚗 Xe đồ chơi' },
                                  { id: 'music', label: '🎸 Nhạc cụ' },
                                  { id: 'book', label: '📚 Sách' },
                                  { id: 'ball', label: '⚽ Quả bóng' },
                                  { id: 'art', label: '🎨 Dụng cụ vẽ' }
                                ].map((o) => (
                                  <button
                                    key={o.id}
                                    onClick={() => setObjectType(o.id)}
                                    className={cn(
                                      "px-2 py-1.5 rounded-xl border text-[10px] font-bold transition-all flex items-center justify-center gap-1 text-center leading-tight",
                                      objectType === o.id ? "bg-olive-700 text-white border-olive-700 shadow-sm" : "bg-white border-stone-200 text-stone-500 hover:bg-stone-50"
                                    )}
                                  >
                                    {o.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Mô Tả</label>
                              <input
                                type="text"
                                placeholder="Ví dụ: Gấu bông..."
                                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 focus:border-transparent outline-none transition-all text-sm bg-stone-50/30"
                                value={objectDescription}
                                onChange={(e) => setObjectDescription(e.target.value)}
                              />
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex justify-end">
                        <button
                          onClick={handleGenerateCharacter}
                          disabled={charLoading || !uploadedImage || !charName}
                          className={cn(
                            "px-8 py-3 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 shadow-lg",
                            charLoading || !uploadedImage || !charName ? "bg-stone-300 cursor-not-allowed shadow-none" : "bg-olive-700 hover:bg-olive-800 shadow-olive-900/20 active:scale-[0.98]"
                          )}
                        >
                          {charLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <User className="w-4 h-4" />}
                          {charLoading ? 'Đang khởi tạo...' : 'Khởi tạo Photo 3D'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Result Area */}
                <AnimatePresence>
                  {character3D && (
                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-3xl p-10 shadow-sm border border-stone-200"
                    >
                      <div className="flex flex-col md:flex-row gap-10 items-center">
                        <div className="w-full md:w-1/2 aspect-square rounded-2xl overflow-hidden border border-stone-100 bg-stone-50 p-4">
                          <img 
                            src={getSafeImageUrl(character3D)} 
                            alt="3D Result" 
                            className="w-full h-full object-contain cursor-zoom-in" 
                            referrerPolicy="no-referrer" 
                            onClick={() => setSelectedImageInfo({ url: getSafeImageUrl(character3D), type: 'character' })}
                          />
                        </div>
                        <div className="flex-1 space-y-6 text-center md:text-left">
                          <div>
                            <h3 className="text-3xl font-serif font-bold text-stone-800 mb-2">Kết quả hoàn tất!</h3>
                            <p className="text-stone-500">Nhân vật 3D của bé đã sẵn sàng để đưa vào những câu chuyện kỳ thú.</p>
                          </div>
                          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                            <button
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = getSafeImageUrl(character3D);
                                link.download = `${charName}_3d.png`;
                                link.click();
                              }}
                              className="px-6 py-3 bg-stone-800 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-stone-900 transition-all shadow-lg shadow-stone-900/10"
                            >
                              <Download className="w-5 h-5" />
                              Tải xuống PNG
                            </button>
                            <button
                              onClick={saveToGoogleSheets}
                              disabled={saveStatus === 'saving'}
                              className={cn(
                                "px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg",
                                saveStatus === 'success' ? "bg-green-500 text-white" : "bg-olive-50 text-olive-700 border border-olive-200 hover:bg-olive-100"
                              )}
                            >
                              {saveStatus === 'saving' ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                              ) : saveStatus === 'success' ? (
                                <CheckCircle className="w-5 h-5" />
                              ) : (
                                <Save className="w-5 h-5" />
                              )}
                              {saveStatus === 'saving' ? 'Đang lưu...' : saveStatus === 'success' ? 'Đã lưu!' : 'Lưu vào thư viện'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="default-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-6xl mx-auto"
            >
              {/* Default Content */}
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
                <h2 className="text-2xl font-serif font-bold text-stone-800 mb-6">Chào mừng</h2>
                <p className="text-stone-500 mb-8">Vui lòng chọn một tính năng từ thanh menu bên trái.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  </div>

      {/* Add Theme Modal */}
      <AnimatePresence>
        {isAddingTheme && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsAddingTheme(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-serif font-bold text-stone-800">Thêm Chủ Đề Mới</h3>
                <button onClick={() => setIsAddingTheme(false)} className="p-2 hover:bg-stone-100 rounded-full transition-all">
                  <X className="w-5 h-5 text-stone-400" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">Tên chủ đề</label>
                  <input
                    type="text"
                    autoFocus
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all"
                    placeholder="Ví dụ: Thám Hiểm Rừng Xanh..."
                    value={newThemeName}
                    onChange={(e) => setNewThemeName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTheme()}
                  />
                </div>
                <button
                  onClick={handleAddTheme}
                  disabled={!newThemeName.trim()}
                  className="w-full py-3.5 bg-olive-700 text-white rounded-xl font-bold hover:bg-olive-800 transition-all shadow-lg shadow-olive-900/20 disabled:bg-stone-200 disabled:shadow-none"
                >
                  Thêm Chủ Đề
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Book Preview Modal */}
      <AnimatePresence>
        {isPreviewOpen && story && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-stone-900/95 backdrop-blur-sm"
            onClick={() => setIsPreviewOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative max-w-[95vw] w-full h-[90vh] bg-stone-100 rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-stone-200">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-olive-100 rounded-2xl">
                    <Book className="w-6 h-6 text-olive-700" />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-stone-800">Xem trước sách</h3>
                    <p className="text-sm text-stone-500">Trải nghiệm lật trang thực tế</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-stone-100 p-1.5 rounded-2xl">
                  <button
                    onClick={() => setPreviewStyle('paperback')}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                      previewStyle === 'paperback' ? "bg-white text-stone-800 shadow-sm" : "text-stone-400 hover:text-stone-600"
                    )}
                  >
                    Paperback
                  </button>
                  <button
                    onClick={() => setPreviewStyle('hardcover')}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                      previewStyle === 'hardcover' ? "bg-white text-stone-800 shadow-sm" : "text-stone-400 hover:text-stone-600"
                    )}
                  >
                    Hardcover
                  </button>
                </div>

                <button 
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-full transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Book Content */}
              <div className="flex-1 relative flex items-center justify-center p-4 sm:p-12 bg-stone-900/50 overflow-hidden">
                <div className="relative w-full h-full max-w-[90vw] flex items-center justify-center perspective-[3000px]">
                  <div className="relative max-w-full max-h-full shadow-2xl" style={{ aspectRatio: `${getNumericAspectRatio() * 2}`, width: 'auto', height: '100%' }}>
                    {/* Left Page */}
                    <div className={cn(
                      "absolute left-0 w-1/2 h-full bg-white shadow-[-10px_10px_30px_rgba(0,0,0,0.3)] origin-right transition-all duration-700 z-10 overflow-hidden",
                      previewStyle === 'hardcover' ? "rounded-l-2xl border-l-4 border-stone-800" : "rounded-l-lg border-l border-stone-300"
                    )}
                    style={{ transform: 'rotateY(5deg)' }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={previewPage}
                          initial={{ rotateY: 90, opacity: 0 }}
                          animate={{ rotateY: 0, opacity: 1 }}
                          exit={{ rotateY: -90, opacity: 0 }}
                          transition={{ duration: 0.7, ease: "easeInOut" }}
                          className="w-full h-full"
                        >
                          {previewPage > 0 ? (
                            <div className="w-full h-full relative">
                              <img 
                                src={pageImages[story.pages[(previewPage - 1) * 2]?.page]!} 
                                className="w-full h-full object-cover"
                                alt="Left Page"
                              />
                              <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-transparent opacity-20 pointer-events-none" />
                              <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/20 to-transparent pointer-events-none" />
                            </div>
                          ) : (
                            <div className="w-full h-full bg-stone-100 flex items-center justify-center border-r border-stone-200">
                              <div className="text-center p-8">
                                <Book className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                                <span className="text-stone-400 font-serif italic block">Bìa trước</span>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Right Page */}
                    <div className={cn(
                      "absolute right-0 w-1/2 h-full bg-white shadow-[10px_10px_30px_rgba(0,0,0,0.3)] origin-left transition-all duration-700 z-10 overflow-hidden",
                      previewStyle === 'hardcover' ? "rounded-r-2xl border-r-4 border-stone-800" : "rounded-r-lg border-r border-stone-300"
                    )}
                    style={{ transform: 'rotateY(-5deg)' }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={previewPage}
                          initial={{ rotateY: -90, opacity: 0 }}
                          animate={{ rotateY: 0, opacity: 1 }}
                          exit={{ rotateY: 90, opacity: 0 }}
                          transition={{ duration: 0.7, ease: "easeInOut" }}
                          className="w-full h-full"
                        >
                          {previewPage === 0 ? (
                            <div className="w-full h-full relative">
                              <img 
                                src={coverImage!} 
                                className="w-full h-full object-cover"
                                alt="Cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-l from-black/10 via-transparent to-transparent opacity-20 pointer-events-none" />
                              <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/20 to-transparent pointer-events-none" />
                            </div>
                          ) : (
                            (previewPage - 1) * 2 + 1 < story.pages.length ? (
                              <div className="w-full h-full relative">
                                <img 
                                  src={pageImages[story.pages[(previewPage - 1) * 2 + 1]?.page]!} 
                                  className="w-full h-full object-cover"
                                  alt="Right Page"
                                />
                                <div className="absolute inset-0 bg-gradient-to-l from-black/10 via-transparent to-transparent opacity-20 pointer-events-none" />
                                <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/20 to-transparent pointer-events-none" />
                              </div>
                            ) : (
                              <div className="w-full h-full bg-stone-100 flex items-center justify-center border-l border-stone-200">
                                <div className="text-center p-8">
                                  <Book className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                                  <span className="text-stone-400 font-serif italic block">Kết thúc</span>
                                </div>
                              </div>
                            )
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Navigation Buttons */}
                    <button
                      onClick={() => setPreviewPage(Math.max(0, previewPage - 1))}
                      disabled={previewPage === 0}
                      className="absolute -left-16 top-1/2 -translate-y-1/2 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all disabled:opacity-0"
                    >
                      <ChevronLeft className="w-8 h-8" />
                    </button>
                    <button
                      onClick={() => setPreviewPage(Math.min(Math.ceil(story.pages.length / 2), previewPage + 1))}
                      disabled={previewPage >= Math.ceil(story.pages.length / 2)}
                      className="absolute -right-16 top-1/2 -translate-y-1/2 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all disabled:opacity-0"
                    >
                      <ChevronRight className="w-8 h-8" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Footer / Progress */}
              <div className="p-6 bg-white border-t border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-stone-500">Trang {previewPage === 0 ? 1 : (previewPage - 1) * 2 + 2} / {story.pages.length + 1}</span>
                  <div className="w-48 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-olive-600 transition-all duration-500"
                      style={{ width: `${((previewPage + 1) / (Math.ceil(story.pages.length / 2) + 1)) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={downloadFullBookPDF}
                    className="flex items-center gap-2 px-6 py-2.5 bg-stone-800 text-white rounded-xl font-bold hover:bg-black transition-all shadow-lg"
                  >
                    <Download className="w-4 h-4" />
                    Tải PDF Full Book
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImageInfo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/90"
            onClick={() => setSelectedImageInfo(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-[90vw] max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative flex-1 bg-white overflow-hidden flex items-center justify-center">
                <img src={getSafeImageUrl(selectedImageInfo.url)} alt="Preview" className="max-w-full max-h-[80vh] object-contain" />
                
                {/* Text Overlay in Modal removed as text is now in images */}

                <button 
                  onClick={() => setSelectedImageInfo(null)}
                  className="absolute top-6 right-6 p-2 bg-stone-100/80 hover:bg-stone-200 text-stone-600 rounded-full transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 flex items-center justify-between bg-white border-t border-stone-100">
                <div>
                  <h3 className="text-xl font-serif font-bold text-stone-800">
                    {selectedImageInfo.type === 'character' ? 'Xem Ảnh 3D' : `Xem Trang ${selectedImageInfo.page === 'cover' ? 'Bìa' : selectedImageInfo.page}`}
                  </h3>
                  <p className="text-sm text-stone-500">
                    {selectedImageInfo.type === 'character' ? 'Nhân vật chính trong câu chuyện của bạn.' : 'Hình ảnh minh họa cho trang truyện.'}
                  </p>
                </div>
                <button
                  onClick={() => handleDownload(selectedImageInfo.url, selectedImageInfo.type === 'character' ? 'character-3d.png' : `page-${selectedImageInfo.page}.png`)}
                  className="px-6 py-3 bg-olive-700 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-olive-800 transition-all shadow-lg"
                >
                  <Download className="w-5 h-5" />
                  Tải xuống PNG
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Import JSON Modal */}
      <AnimatePresence>
        {isImportModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsImportModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-stone-100 rounded-2xl">
                    <FileJson className="w-6 h-6 text-stone-700" />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-stone-800">Nhập nội dung từ JSON</h3>
                    <p className="text-sm text-stone-500">Dán mã JSON của bạn vào đây để cập nhật truyện</p>
                  </div>
                </div>
                <button onClick={() => setIsImportModalOpen(false)} className="p-2 hover:bg-stone-100 rounded-full transition-all">
                  <X className="w-5 h-5 text-stone-400" />
                </button>
              </div>
              
              <div className="flex-1 min-h-0 mb-6">
                <textarea
                  autoFocus
                  className="w-full h-full p-4 rounded-2xl border border-stone-200 focus:ring-2 focus:ring-olive-500 outline-none transition-all font-mono text-xs bg-stone-50 custom-scrollbar resize-none"
                  placeholder='{ "title": "...", "pages": [...] }'
                  value={jsonImportValue}
                  onChange={(e) => setJsonImportValue(e.target.value)}
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setIsImportModalOpen(false)}
                  className="flex-1 py-3.5 bg-stone-100 text-stone-600 rounded-xl font-bold hover:bg-stone-200 transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={() => handleImportJson(jsonImportValue)}
                  disabled={!jsonImportValue.trim()}
                  className="flex-[2] py-3.5 bg-olive-700 text-white rounded-xl font-bold hover:bg-olive-800 transition-all shadow-lg shadow-olive-900/20 disabled:bg-stone-200 disabled:shadow-none"
                >
                  Cập nhật nội dung
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .bg-olive-50 { background-color: #f5f5f0; }
        .bg-olive-100 { background-color: #e9e9e0; }
        .text-olive-600 { color: #5a5a40; }
        .text-olive-700 { color: #4a4a30; }
        .text-olive-800 { color: #3a3a20; }
        .bg-olive-700 { background-color: #5a5a40; }
        .hover\\:bg-olive-800:hover { background-color: #4a4a30; }
        .focus\\:ring-olive-500:focus { --tw-ring-color: #5a5a40; }
        .accent-olive-600 { accent-color: #5a5a40; }
        .border-olive-100 { border-color: #e9e9e0; }
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e2d5;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d1c1;
        }
      `}</style>
    </>
  );
}

/*
GOOGLE APPS SCRIPT CODE (Copy this to your Apps Script Editor):

// GOOGLE APPS SCRIPT FOR STORYBOOK & 3D CHARACTER APP
// 
// HƯỚNG DẪN SỬ DỤNG:
// 1. Tạo một Google Sheet mới.
// 2. Tại hàng 1 (Row 1), tạo các tiêu đề cột (Headers) sau:
//    id, title, child_name, age, interests, theme, story_content, cover_image, page_images, character_3d, original_image_url, gender, eye_color, sku, order_id, char_type, pet_type, pet_breed, object_type, object_description, key_prompt, font, color, text_positions, text_bg_opacity, dimensions
// 3. Vào menu Extensions > Apps Script.
// 4. Xóa hết mã mặc định và dán toàn bộ đoạn mã dưới đây vào.
// 5. Nhấn Deploy > New Deployment.
// 6. Chọn Select type > Web App.
// 7. Cấu hình:
//    - Description: Storybook Backend
//    - Execute as: Me
//    - Who has access: Anyone
// 8. Nhấn Deploy, copy URL Web App nhận được.
// 
// LƯU Ý QUAN TRỌNG VỀ QUYỀN TRUY CẬP (AUTHORIZATION):
// Nếu bạn gặp lỗi "Bạn không có quyền thực hiện lệnh gọi DriveApp...", hãy làm như sau:
// a. Trong trình soạn thảo Apps Script, chọn hàm "getOrCreateFolder" ở thanh công cụ phía trên.
// b. Nhấn nút "Run" (Chạy).
// c. Một hộp thoại "Authorization Required" sẽ hiện ra -> Nhấn "Review Permissions".
// d. Chọn tài khoản Google của bạn.
// e. Nhấn "Advanced" (Nâng cao) -> Nhấn "Go to [Tên dự án] (unsafe)".
// f. Nhấn "Allow" (Cho phép).
// g. Sau khi chạy thành công một lần, hãy thử Lưu lại từ ứng dụng.
// 
// 9. Dán URL này vào biến VITE_GOOGLE_SCRIPT_URL trong phần Settings > Secrets của AI Studio.

// Dòng này giúp Google nhận diện quyền truy cập Drive:
// DriveApp.getFiles();

function log(msg) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("SystemLog") || ss.insertSheet("SystemLog");
    sheet.appendRow([new Date(), msg]);
  } catch (e) {}
}

function getOrCreateFolder(folderName) {
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  } else {
    return DriveApp.createFolder(folderName);
  }
}

function saveBase64ToDrive(base64Data, fileName, folder) {
  if (!base64Data || typeof base64Data !== 'string' || !base64Data.startsWith('data:image')) {
    return base64Data;
  }

  try {
    var splitData = base64Data.split(',');
    var contentType = splitData[0].split(':')[1].split(';')[0];
    var bytes = Utilities.base64Decode(splitData[1]);
    var blob = Utilities.newBlob(bytes, contentType, fileName);
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return "https://drive.google.com/uc?export=view&id=" + file.getId();
  } catch (e) {
    log("Error saving image " + fileName + ": " + e.toString());
    return base64Data;
  }
}

function getOrInitialiseSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = "Projects";
  var sheet = ss.getSheetByName(sheetName);
  
  var headers = [
    "id", "title", "child_name", "age", "interests", "theme", "story_content", 
    "cover_image", "page_images", "character_3d", "original_image_url", "gender", 
    "eye_color", "sku", "order_id", "char_type", "pet_type", "pet_breed", 
    "object_type", "object_description", "key_prompt", "font", "color", 
    "text_positions", "text_bg_opacity", "dimensions"
  ];

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#f3f3f3");
    sheet.setFrozenRows(1);
    log("Created new Projects sheet");
  }
  return sheet;
}

function doGet(e) {
  try {
    var sheet = getOrInitialiseSheet();
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var result = [];
    
    if (data.length > 1) {
      for (var i = 1; i < data.length; i++) {
        var obj = {};
        for (var j = 0; j < headers.length; j++) {
          obj[headers[j]] = data[i][j];
        }
        result.push(obj);
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    log("GET Error: " + err.toString());
    return ContentService.createTextOutput(JSON.stringify({error: err.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  log("Received POST request");
  try {
    var sheet = getOrInitialiseSheet();
    var params;
    
    // Try multiple ways to parse the incoming data
    if (e.postData && e.postData.contents) {
      log("Parsing postData.contents");
      try {
        params = JSON.parse(e.postData.contents);
      } catch (jsonErr) {
        log("JSON parse failed, trying parameter");
        params = e.parameter;
      }
    } else {
      log("No postData, using parameter");
      params = e.parameter;
    }

    if (!params || !params.action) {
      log("Invalid params: " + JSON.stringify(params));
      return ContentService.createTextOutput(JSON.stringify({success: false, error: "No action specified"}))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var action = params.action;
    log("Action: " + action);

    if (action === 'save') {
      var id = params.id;
      log("Saving project ID: " + id);
      var folder = getOrCreateFolder("Storybook_Images");
      
      // Process images
      if (params.cover_image) params.cover_image = saveBase64ToDrive(params.cover_image, "cover_" + id + ".png", folder);
      if (params.character_3d) params.character_3d = saveBase64ToDrive(params.character_3d, "char3d_" + id + ".png", folder);
      if (params.original_image_url) params.original_image_url = saveBase64ToDrive(params.original_image_url, "original_" + id + ".png", folder);
      
      if (params.page_images) {
        try {
          var pages = typeof params.page_images === 'string' ? JSON.parse(params.page_images) : params.page_images;
          for (var pageNum in pages) {
            if (pages[pageNum] && pages[pageNum].startsWith('data:image')) {
              pages[pageNum] = saveBase64ToDrive(pages[pageNum], "page_" + pageNum + "_" + id + ".png", folder);
            }
          }
          params.page_images = JSON.stringify(pages);
        } catch (e) {
          log("Error processing page_images: " + e.toString());
        }
      }

      var data = sheet.getDataRange().getValues();
      var headers = data[0];
      var rowIndex = -1;
      
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] == id) {
          rowIndex = i + 1;
          break;
        }
      }
      
      var rowData = [];
      headers.forEach(function(header) {
        var val = params[header];
        if (typeof val === 'object' && val !== null) {
          rowData.push(JSON.stringify(val));
        } else {
          rowData.push(val || "");
        }
      });
      
      if (rowIndex > 0) {
        sheet.getRange(rowIndex, 1, 1, headers.length).setValues([rowData]);
        log("Updated row " + rowIndex);
      } else {
        sheet.appendRow(rowData);
        log("Appended new row");
      }
      
      return ContentService.createTextOutput(JSON.stringify({success: true}))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'delete') {
      var id = params.id;
      var data = sheet.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] == id) {
          sheet.deleteRow(i + 1);
          log("Deleted row for ID: " + id);
          break;
        }
      }
      return ContentService.createTextOutput(JSON.stringify({success: true}))
        .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (err) {
    log("POST Global Error: " + err.toString());
    return ContentService.createTextOutput(JSON.stringify({success: false, error: err.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
*/
