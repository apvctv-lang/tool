import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface StoryParams {
  childName: string;
  age: number;
  interests: string;
  theme: string;
  keyPrompt?: string;
  pageCount: number;
  language: string;
  charType?: 'Person' | 'Pet' | 'Object';
  charGender?: 'Boy' | 'Girl';
  petType?: string;
  petBreed?: string;
  objectType?: string;
  objectDescription?: string;
  font?: string;
  color?: string;
}

export interface StoryPage {
  page: number;
  is_double: boolean;
  text: string;
  layout: string;
  design: {
    text_color: string;
    font: string;
    background: string;
  };
  image_prompt: string;
}

export interface FullStory {
  id: string;
  title: string;
  summary: string;
  character_profile: {
    name: string;
    type: string;
    appearance: string;
    outfit: string;
    colors: string;
    unique_traits: string;
  };
  book_setup: {
    language: string;
    size: string;
    theme: string;
    tone: string;
    page_count: number;
    text_color: string;
    font: string;
    illustration_style: string;
  };
  cover: {
    title_text: string;
    subtitle: string;
    description: string;
    image_prompt: string;
  };
  pages: StoryPage[];
  lesson_end: string;
}

export async function generateStory(params: StoryParams): Promise<FullStory> {
  const { 
    childName, age, interests, theme, keyPrompt, pageCount, language,
    charType = 'Person', charGender, petType, petBreed, objectType, objectDescription
  } = params;
  
  let characterContext = "";
  let characterTypeLabel = "";
  
  // Map IDs to descriptive labels
  const petTypeMap: Record<string, string> = {
    'dog': 'Chó (Dog)',
    'cat': 'Mèo (Cat)',
    'rabbit': 'Thỏ (Rabbit)',
    'hamster': 'Hamster',
    'bird': 'Chim (Bird)',
    'fish': 'Cá (Fish)'
  };
  
  const objectTypeMap: Record<string, string> = {
    'plush': 'Thú nhồi bông (Plush/Teddy Bear)',
    'car': 'Xe đồ chơi (Toy Car)',
    'music': 'Nhạc cụ (Musical Instrument)',
    'book': 'Sách (Book)',
    'ball': 'Quả bóng (Ball)',
    'art': 'Dụng cụ vẽ (Art Tool)'
  };

  if (charType === 'Person') {
    characterTypeLabel = "em bé (human child)";
    characterContext = `Nhân vật chính là một em bé tên là ${childName}, ${age} tuổi, giới tính ${charGender === 'Boy' ? 'Nam' : 'Nữ'}.`;
  } else if (charType === 'Pet') {
    const petLabel = petTypeMap[petType || ''] || petType || 'thú cưng';
    characterTypeLabel = `thú cưng ${petLabel}`;
    characterContext = `Nhân vật chính là một thú cưng tên là ${childName}. 
    Loại thú cưng: ${petLabel}. 
    Giống: ${petBreed || 'Chưa xác định'}. 
    ĐẶC BIỆT LƯU Ý: Đây là một con ${petLabel}, KHÔNG ĐƯỢC nhầm lẫn sang loài khác (ví dụ: không được biến Chó thành Mèo).`;
  } else if (charType === 'Object') {
    const objectLabel = objectTypeMap[objectType || ''] || objectType || 'đồ vật';
    characterTypeLabel = `vật thể ${objectLabel}`;
    characterContext = `Nhân vật chính là một đồ vật/nhân vật hư cấu tên là ${childName}. 
    Loại: ${objectLabel}. 
    Mô tả chi tiết: ${objectDescription || 'Sinh động'}. 
    ĐẶC BIỆT LƯU Ý: Đây là một ${objectLabel}. Nếu là "Thú nhồi bông" (Plush/Teddy Bear) thì phải luôn là "Thú nhồi bông", TUYỆT ĐỐI KHÔNG ĐƯỢC biến thành "Thỏ bông" hay loài khác trừ khi có mô tả cụ thể.`;
  }

  const prompt = `Viết một câu chuyện thiếu nhi cá nhân hóa và tạo các mô tả hình ảnh (prompts) cực kỳ chi tiết.
  
  THÔNG TIN NHÂN VẬT CHÍNH (TUÂN THỦ NGHIÊM NGẶT):
  - Tên: ${childName}
  - Loại nhân vật: ${characterTypeLabel}
  - Chi tiết bổ sung: ${characterContext}
  
  BỐI CẢNH & CHỦ ĐỀ:
  - Bé (hoặc nhân vật chính) thích: ${interests}
  - Chủ đề của câu chuyện: ${theme}
  - Số lượng trang nội dung: ${pageCount} trang (không tính trang bìa).
  - Ngôn ngữ: ${language}.
  ${keyPrompt ? `- Cốt truyện chính hoặc từ khóa gợi ý: ${keyPrompt}` : ''}
  
  YÊU CẦU VỀ CẤU TRÚC TRUYỆN (STORY STRUCTURE):
  Tuân theo luồng cảm xúc sau:
  1. Giới thiệu (Nhân vật là ai)
  2. Ước mơ hoặc mục tiêu của nhân vật
  3. Quá trình nỗ lực hoặc rèn luyện
  4. Gặp khó khăn hoặc thất bại nhỏ
  5. Giúp đỡ người khác (Khoảnh khắc cảm xúc then chốt)
  6. Bài học rút ra
  7. Kết thúc hạnh phúc
  
  YÊU CẦU VỀ NỘI DUNG & NGÔN NGỮ:
  - Giọng văn: Ấm áp, tử tế, khuyến khích.
  - Độ dài câu: Ngắn gọn (tối đa 10-15 từ mỗi câu).
  - Sử dụng tên ${childName} khoảng 3-5 lần trong toàn bộ truyện.
  - Đảm bảo tính nhất quán của nhân vật từ đầu đến cuối.
  
  YÊU CẦU VỀ MÔ TẢ HÌNH ẢNH (IMAGE PROMPTS):
  - Mỗi trang phải có một "image_prompt" bằng tiếng Anh tuân thủ cấu trúc: [SCENE] + [LAYOUT TYPE] + [TEXT POSITION].
  - STYLE: 3D soft cartoon + watercolor texture, soft warm natural lighting, pastel kid-friendly color palette, polished 3D animation aesthetic.
  - LAYOUT TYPE: Always use "full-bleed full-page illustration".
  - TEXT POSITION: Describe a logical position (top or bottom) where text can be overlaid without covering the character's face or main action.
  - QUAN TRỌNG NHẤT: Trong MỌI image_prompt, bạn PHẢI bắt đầu bằng việc mô tả chính xác ${childName} là một ${characterTypeLabel} với ngoại hình, màu sắc và trang phục nhất quán.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: `You are a professional children's book author and illustrator.
      
      ART STYLE (GLOBAL LOCK):
      - Style: 3D soft cartoon + watercolor texture.
      - Lighting: soft, warm, natural light.
      - Texture: soft, smooth, slightly fluffy.
      - Environment: simple, child-friendly, clean, not cluttered.
      - Composition: Focus on character as main subject, add soft depth (background blur).
      
      STORY WRITING RULES:
      - Tone: warm, kind, encouraging.
      - Sentence length: short (10–15 words max).
      - Grammar: 100% correct.
      - Spelling: Perfect spelling is mandatory. Double-check all words.
      - NO SPECIAL CHARACTERS: Do not use markdown symbols (like **, _, #) or random technical labels in the story text.
      - Avoid: complex sentences, unnatural phrasing.
      
      NHIỆM VỤ QUAN TRỌNG NHẤT: Bạn phải tuyệt đối tuân thủ loại nhân vật và phong cách nghệ thuật được cung cấp.
      
      Hãy trả về kết quả dưới dạng JSON cấu trúc. ĐẶC BIỆT LƯU Ý: Phải đảm bảo chính tả, dấu câu và ngữ pháp tiếng Việt hoàn hảo 100%. Tuyệt đối không chèn các ký tự lạ vào văn bản.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "A unique UUID for the story" },
          title: { type: Type.STRING },
          summary: { type: Type.STRING, description: "A brief summary of the story" },
          character_profile: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              type: { type: Type.STRING },
              appearance: { type: Type.STRING },
              outfit: { type: Type.STRING },
              colors: { type: Type.STRING },
              unique_traits: { type: Type.STRING }
            },
            required: ["name", "type", "appearance", "outfit", "colors", "unique_traits"]
          },
          book_setup: {
            type: Type.OBJECT,
            properties: {
              language: { type: Type.STRING },
              size: { type: Type.STRING },
              theme: { type: Type.STRING },
              tone: { type: Type.STRING },
              page_count: { type: Type.INTEGER },
              text_color: { type: Type.STRING },
              font: { type: Type.STRING },
              illustration_style: { type: Type.STRING }
            },
            required: ["language", "size", "theme", "tone", "page_count", "text_color", "font", "illustration_style"]
          },
          cover: {
            type: Type.OBJECT,
            properties: {
              title_text: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              description: { type: Type.STRING },
              image_prompt: { type: Type.STRING }
            },
            required: ["title_text", "subtitle", "description", "image_prompt"]
          },
          pages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                page: { type: Type.INTEGER },
                is_double: { type: Type.BOOLEAN },
                text: { type: Type.STRING },
                layout: { type: Type.STRING },
                design: {
                  type: Type.OBJECT,
                  properties: {
                    text_color: { type: Type.STRING },
                    font: { type: Type.STRING },
                    background: { type: Type.STRING }
                  },
                  required: ["text_color", "font", "background"]
                },
                image_prompt: { type: Type.STRING }
              },
              required: ["page", "is_double", "text", "layout", "design", "image_prompt"]
            }
          },
          lesson_end: { type: Type.STRING }
        },
        required: ["id", "title", "summary", "character_profile", "book_setup", "cover", "pages", "lesson_end"]
      }
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse story JSON", e);
    throw new Error("Không thể tạo cấu trúc truyện. Vui lòng thử lại.");
  }
}

export async function generateImagePrompt(storyText: string, characterDescription?: string): Promise<string> {
  const prompt = `Based on the following children's story, generate a concise, descriptive English prompt for an AI image generator following the structure: [SCENE] + [LAYOUT TYPE] + [TEXT POSITION].
  
  STYLE: full-page children's book illustration, vibrant colors, clean, cute, friendly.
  LAYOUT TYPE: full-bleed illustration.
  
  ${characterDescription ? `CRITICAL: The main character is: ${characterDescription}. You MUST describe this character accurately in the prompt.` : ''}
  
  Story: ${storyText.substring(0, 500)}...`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are a professional children's book illustrator and layout designer. Your output must be only the English prompt text following the [SCENE] + [LAYOUT TYPE] + [TEXT POSITION] structure. Focus on full-page, immersive illustrations.",
    },
  });

  return response.text || "A magical children's book illustration";
}

export async function regeneratePagePrompt(
  childName: string,
  characterTypeLabel: string,
  characterContext: string,
  pageText: string,
  theme: string,
  interests: string
): Promise<string> {
  const prompt = `Bạn là một chuyên gia minh họa sách thiếu nhi. Hãy tạo ra một "image_prompt" bằng tiếng Anh cực kỳ chi tiết cho trang sách sau đây.
  
  NHÂN VẬT CHÍNH:
  - Tên: ${childName}
  - Loại: ${characterTypeLabel}
  - Bối cảnh: ${characterContext}
  
  NỘI DUNG TRANG NÀY:
  "${pageText}"
  
  CHỦ ĐỀ TRUYỆY: ${theme}
  SỞ THÍCH CỦA BÉ: ${interests}
  
  YÊU CẦU VỀ STYLE (TUÂN THỦ NGHIÊM NGẶT):
  - Style: 3D soft cartoon + watercolor texture.
  - Lighting: soft, warm, natural light.
  - Texture: soft, smooth, slightly fluffy.
  - Environment: simple, child-friendly, clean, not cluttered.
  
  YÊU CẦU VỀ CẤU TRÚC PROMPT:
  - Cấu trúc: [SCENE] + [LAYOUT TYPE] + [TEXT POSITION]
  - LAYOUT TYPE: Always use "full-bleed full-page illustration".
  - TEXT POSITION: Describe a logical position (top or bottom) where text can be overlaid.
  - ĐẶC BIỆT: Phải mô tả ngoại hình nhân vật chính một cách nhất quán.
  
  Chỉ trả về chuỗi prompt tiếng Anh, không thêm bất kỳ văn bản nào khác.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text.trim();
}

async function imageToBase64(imageSource: string): Promise<{ data: string, mimeType: string } | null> {
  if (!imageSource) return null;
  
  if (imageSource.startsWith('data:')) {
    try {
      const [header, data] = imageSource.split(',');
      const mimeType = header.split(':')[1].split(';')[0];
      return { data, mimeType };
    } catch (e) {
      console.error("Error parsing data URL:", e);
      return null;
    }
  }
  
  // It's a URL
  try {
    let url = imageSource;
    if (url.startsWith('//')) {
      url = 'https:' + url;
    }
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve({ data: base64, mimeType: blob.type });
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Error converting image URL to base64:", error);
    return null;
  }
}

export async function generateIllustration(
  englishPrompt: string, 
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1",
  referenceImage?: string,
  textToOverlay?: string,
  font?: string,
  color?: string,
  isCover: boolean = false,
  childName?: string
): Promise<string | null> {
  try {
    // Sanitize textToOverlay to remove any hashtags, technical labels, or markdown asterisks
    const sanitizedText = textToOverlay 
      ? textToOverlay.split('#')[0].replace(/\*/g, '').trim() 
      : undefined;

    const promptMaster = `
    STYLE (GLOBAL LOCK):
    - 3D soft cartoon + watercolor texture
    - soft lighting, warm natural light, pastel colors
    - clean, cute, friendly, simple shapes
    - slightly fluffy textures, smooth surfaces
    - consistent character design across pages
    - high resolution, print-ready

    SCENE & BACKGROUND:
    - simple, child-friendly environment
    - clean background, not cluttered
    - focus on character as main subject
    - soft depth of field (slight background blur)

    LAYOUT:
    - clear composition, not messy
    - leave proper space for text (top or bottom)
    - text must be readable and not overlapping character's face or main action
    - balanced margins (top, bottom, left, right)
    - full-bleed composition, immersive scene

    STRICT TEXT RENDERING RULES:
    - The text color MUST be the EXACT color value "${color}". DO NOT use any other color.
    - The text MUST be rendered in the "${font}" font style consistently across all pages.
    - NO MARKDOWN: DO NOT include asterisks (**), underscores (_), or any other markdown symbols in the image text.
    - NO SPECIAL CHARACTERS: Use only standard alphanumeric characters and basic punctuation (! . , ?).
    - PERFECT SPELLING: Double-check every word for correct spelling.
    - Proper nouns (names like "${childName || 'the child'}") MUST be rendered in UPPERCASE within the image text, but WITHOUT any bolding symbols or asterisks.
    - Render the text exactly once, at the most appropriate position.
    - FONT SIZE: Use a consistent, legible font size for all story text. Do not make some words larger or smaller than others.
    - CAPITALIZATION: Follow the provided text's capitalization EXACTLY. If a word is lowercase, render it lowercase. If it is uppercase, render it uppercase.

    OUTPUT:
    - single page illustration
    - white or light background preferred
    - no watermarks, no hashtags, no style names, no technical labels
    - no gibberish text, no random letters
    - do not merge text into image, keep text clear and separate
    - maintain consistent style
    - avoid overcrowded composition
    `;

    const coverStyle = isCover ? `
    COVER SPECIFIC:
    - Make the title text LARGE, and EYE-CATCHING.
    - Use 3D effects or shadows for the title to make it pop.
    - Use magical, high-contrast lighting to attract children's attention.
    - The main character should be front and center, looking friendly and inviting.
    - The title should be the most prominent element on the page.
    - CRITICAL: The main character on the cover MUST be 100% IDENTICAL to the character in the reference image. No variations in features, hair, or outfit.
    - FONT: Use a unique, artistic, and very prominent display font for the title.
    ` : `
    STORY PAGE SPECIFIC:
    - FONT: Use the EXACT SAME font style for all story pages to ensure a professional, consistent look.
    - CONSISTENCY: Maintain the same text size and placement style across all pages.
    - COLOR: Use the EXACT color provided in the parameters. Do not deviate.
    - TEXT FLOW: Render the text in a clean, straight line or simple block. No distorted or wavy text.
    `;

    const textPosition = isCover 
      ? "at the top or center, styled as a prominent book title" 
      : "at the top, center, or bottom, whichever is most readable and artistically balanced for the scene";

    const parts: any[] = [
      {
        text: `${promptMaster}
        ${coverStyle}
        
        Now generate based on this structure: [SCENE] + [LAYOUT TYPE] + [TEXT POSITION]
        
        [SCENE]: ${englishPrompt}
        [LAYOUT TYPE]: full-bleed full-page illustration
        [TEXT POSITION]: ${sanitizedText ? `text integrated ${textPosition}: "${sanitizedText}"` : "no text"}
        
        ${sanitizedText ? `CRITICAL TEXT FORMATTING: 
        - Proper nouns (names like "${childName || 'the child'}") MUST be rendered in UPPERCASE within the image text.
        - DO NOT include any markdown characters like asterisks (**) or underscores (_) in the image text.
        - NO SPECIAL CHARACTERS: Use only standard alphanumeric characters and basic punctuation (! . , ?). Do not insert random symbols or technical labels.
        - PERFECT SPELLING: Double-check every word for correct spelling. No typos allowed.
        - Ensure the text is perfectly legible and clearly visible.
        - DO NOT use any bolding symbols. If you want to emphasize a word, just use UPPERCASE.
        
        NEGATIVE PROMPT FOR TEXT:
        - NO asterisks (*), NO underscores (_), NO hashtags (#).
        - NO inconsistent font sizes, NO distorted letters, NO wavy lines.
        - NO overlapping text, NO text merged into characters.
        - NO random symbols, NO technical labels, NO watermarks.` : ""}

        ${referenceImage ? "CRITICAL: You MUST maintain the EXACT character design, features, and style from the provided reference image. The character in the scene must be the same character as in the reference image." : ""}
        ${sanitizedText ? `CRITICAL: You MUST include the following text clearly, with PERFECT SPELLING and CONSISTENT FONT SIZE within the image: "${sanitizedText}". 
        CRITICAL: Render the text ONLY ONCE at the most appropriate position for readability. DO NOT repeat the text in multiple locations.
        CRITICAL: DO NOT include any hashtags, style names, markdown symbols, or technical labels (like #DisneyStyle or #4285Gtyle) in the image text. Only render the actual story text provided.
        ${font ? `The text MUST be rendered in the "${font}" font style consistently across all pages.` : ''}
        ${color ? `The text color MUST be the EXACT color value "${color}". DO NOT use any other color.` : ''}
        The text should be legible, beautifully placed, and integrated into the illustration style. Ensure the text is not cut off and is easy to read.` : "DO NOT include any text, letters, numbers, or labels in the image."}
        `,
      },
    ];

    if (referenceImage) {
      const imageData = await imageToBase64(referenceImage);
      if (imageData) {
        parts.push({
          inlineData: {
            data: imageData.data,
            mimeType: imageData.mimeType,
          },
        });
      }
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    return null;
  }
}

export interface CharacterDetails {
  type: 'Person' | 'Pet' | 'Object';
  name: string;
  gender?: string;
  age?: string;
  eyeColor?: string;
  petType?: string;
  petBreed?: string;
  objectType?: string;
  objectDescription?: string;
  font?: string;
  color?: string;
}

export async function generate3DCharacter(
  imageSource: string, 
  details: CharacterDetails
): Promise<string | null> {
  try {
    const { type, gender, age, eyeColor, petType, petBreed, objectType, objectDescription, font, color, name } = details;
    
    let specificPrompt = "";
    if (type === 'Person') {
      specificPrompt = `Transform this person into a high-quality 3D Stylized Character / Toy Figurine based on the photo. 
            This is the MAIN CHARACTER named "${name}" for a children's story.
            Character Details:
            - Gender: ${gender}
            - Age: ${age} years old
            - Eye Color: ${eyeColor}
            ${font ? `- Preferred Font Style for name/branding: ${font}` : ''}
            ${color ? `- Primary Theme Color: ${color}` : ''}
            
            The character should be a FULL BODY 3D render, showing the person from head to toe. 
            Maintain recognizable facial features, hair, and clothing style from the photo but in a polished 3D animation aesthetic (Disney/Pixar style). 
            The character should have a soft, clean skin texture and vibrant colors.`;
    } else if (type === 'Pet') {
      specificPrompt = `Transform this pet into a high-quality 3D Stylized Character / Toy Figurine based on the photo. 
            This is the MAIN CHARACTER pet named "${name}" for a children's story.
            Pet Details:
            - Type: ${petType}
            - Breed/Species: ${petBreed}
            ${font ? `- Preferred Font Style for name/branding: ${font}` : ''}
            ${color ? `- Primary Theme Color: ${color}` : ''}
            
            The pet should be a FULL BODY 3D render, showing the animal in a cute, expressive pose. 
            Maintain recognizable features and fur patterns from the photo but in a polished 3D animation aesthetic (Disney/Pixar style). 
            The pet should have soft, detailed fur/skin texture and vibrant colors.`;
    } else if (type === 'Object') {
      specificPrompt = `Transform this object into a high-quality 3D Stylized Object / Toy Figurine based on the photo. 
            This is the MAIN CHARACTER object named "${name}" for a children's story.
            Object Details:
            - Type: ${objectType}
            - Description: ${objectDescription}
            ${font ? `- Preferred Font Style for name/branding: ${font}` : ''}
            ${color ? `- Primary Theme Color: ${color}` : ''}
            
            The object should be a 3D render, showing it in a polished, appealing way. 
            Maintain recognizable features and textures from the photo but in a polished 3D toy aesthetic. 
            The object should have high-quality materials (plastic, wood, fabric, etc.) and vibrant colors.`;
    }

    const prompt = `${specificPrompt}
            
            IMPORTANT: The result must be isolated on a PURE WHITE BACKGROUND. No scenery, no environment, no floor, just the 3D asset. 
            CRITICAL: DO NOT include any text, names, labels, letters, or numbers in the image. The character's name should NOT be written anywhere.
            High-end 3D render, Octane render, studio lighting, soft shadows, 8k resolution, masterpiece quality, high detail.`;

    const imageData = await imageToBase64(imageSource);
    if (!imageData) {
      throw new Error("Could not process source image.");
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageData.data,
              mimeType: imageData.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating 3D character:", error);
    return null;
  }
}

export async function suggestFont(theme: string, storyText: string): Promise<string> {
  const prompt = `Based on the following story theme and text, suggest the most appropriate font style from this list: 
  - Disney Style (Whimsical, magical, playful)
  - Pixar Style (Modern, clean, bold, friendly)
  - Comic Sans (Fun, informal, child-friendly)
  - Elegant Serif (Classic, sophisticated, traditional)
  - Modern Sans (Clean, minimal, professional)
  - Handwritten (Personal, warm, organic)
  
  Theme: ${theme}
  Story snippet: ${storyText.substring(0, 300)}...
  
  Return ONLY the name of the font from the list above.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    
    const suggested = response.text?.trim() || "Disney Style";
    // Ensure it matches one of our keys
    const validFonts = ["Disney Style", "Pixar Style", "Comic Sans", "Elegant Serif", "Modern Sans", "Handwritten"];
    return validFonts.find(f => suggested.includes(f)) || "Disney Style";
  } catch (error) {
    console.error("Error suggesting font:", error);
    return "Disney Style";
  }
}
