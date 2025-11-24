//const API_KEY = "AIzaSyBPfTKMzw30dEWICPMdth7CdDwsYH1FI3M"; // 🚨 IMPORTANT: Replace with your actual key
 const API_KEY = "AIzaSyBPfTKMzw30dEWICPMdth7CdDwsYH1FI3M"; // (Placeholder from original code)

// Initialize Speech Recognition
const r = new (window.webkitSpeechRecognition || window.SpeechRecognition)();
r.lang = 'hi-IN'; // Set language to Hindi
r.continuous = false; // Stop after first result
r.interimResults = false;

// Get the output DOM element
const output = document.getElementById("out");

// --- Helper function to speak the text ---
const speakReply = (text) => {
    if (!text) return;

    const u = new SpeechSynthesisUtterance(text);
    u.lang = "hi-IN";

    // Wait for voices to be loaded, then assign a Hindi voice if available
    const setVoice = () => {
        const voices = speechSynthesis.getVoices();
        // Look for Hindi voice, checking for both locale code and name
        const hiVoice = voices.find(v => v.lang === "hi-IN" || v.name.includes("Google Hindi"));
        
        if (hiVoice) {
            u.voice = hiVoice;
        }
        
        // Speak the text
        setTimeout(() => speechSynthesis.speak(u), 200);
    };

    // Use 'onvoiceschanged' event to ensure voices are loaded
    if (speechSynthesis.getVoices().length === 0) {
        speechSynthesis.onvoiceschanged = setVoice;
    } else {
        setVoice();
    }
};


// --- Button Click Handler ---
function handleclick() {
    
    r.start();
}


// --- Speech Recognition Result Handler ---
r.onresult = async (e) => {
    // 1. EXTRACT THE USER'S TRANSCRIPT (FIXED ERROR 1)
    const t = e.results[0][0].transcript;
    output.textContent = `You said: ${t}`;
    
    let reply = "क्षमा करें, मुझे आपका जवाब नहीं मिल सका।"; // Default error message
    
    try {
        // 2. CALL GEMINI API
        const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: t }] }] // Send user's transcript 't'
                })
            }
        );
        const data = await res.json();

        // Basic check for a valid reply
        if (data.candidates && data.candidates.length > 0) {
            reply = data.candidates[0]?.content?.parts[0]?.text;
        } else if (data.error) {
            console.error("API Error:", data.error);
            reply = `API Error: ${data.error.message}`;
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        reply = "नेटवर्क या सर्वर त्रुटि। कृपया पुनः प्रयास करें।";
    }

    // 3. DISPLAY AND SPEAK THE AI'S REPLY (FIXED ERROR 2)
    output.textContent = `AI Reply: ${reply}`;
    speakReply(reply);
};

// --- Error Handling for Recognition ---
r.onerror = (e) => {
    output.textContent = `Error: ${e.error}`;
    console.error('Speech Recognition Error:', e.error);
};

// Add the handleclick function to the global scope if not already there
window.handleclick = handleclick;