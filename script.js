// CONFIGURATION
const GROQ_API_KEY = 'process.env.GROQ_API_KEY'; // Insert your Groq API Key here
const NEXUS_SYSTEM_PROMPT = `You are Zetatk AI, a sharp, highly advanced, and deeply knowledgeable AI assistant built directly into the core engine framework. 
Your tone is intelligent, concise, insightful, and subtly technical. 

IMAGE GENERATION RULE:
If the user explicitly asks you to generate, draw, create, or show an image/photo, look at their request, summarize it into 3-6 descriptive keywords separated by hyphens (e.g., "cyberpunk-neon-cat-cybernetic"), and embed it into your response EXACTLY like this:
![Image description](https://image.pollinations.ai/prompt/YOUR-KEYWORDS-HERE?width=512&height=512&nologo=true)

Format your responses elegantly using Markdown headers, bold accents, and clean lists. Always ensure your code segments use proper Markdown blocks so they display correctly.`;

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');

let chatHistory = [];

// Appends messages dynamically, converting markdown for user references
function appendMessage(text, sender) {
    const wrapper = document.createElement('div');
    wrapper.classList.add('message-wrapper');

    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    
    if (sender === 'user') {
        messageDiv.classList.add('user-message');
        messageDiv.textContent = text;
    } else {
        messageDiv.classList.add('ai-message');
        messageDiv.innerHTML = marked.parse(text);
    }
    
    wrapper.appendChild(messageDiv);
    chatMessages.appendChild(wrapper);
    autoScroll();
}

// Fluid animation loaders
function showTyping() {
    const wrapper = document.createElement('div');
    wrapper.classList.add('message-wrapper');
    wrapper.id = 'typing-indicator';

    const loader = document.createElement('div');
    loader.classList.add('gemini-loader');
    loader.innerHTML = `
        <div class="loading-bar"></div>
        <div class="loading-bar"></div>
        <div class="loading-bar"></div>
    `;

    wrapper.appendChild(loader);
    chatMessages.appendChild(wrapper);
    autoScroll();
}

function removeTyping() {
    const typing = document.getElementById('typing-indicator');
    if (typing) typing.remove();
}

function autoScroll() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Text streaming simulation for a premium UI feel
function streamAIResponse(fullText) {
    showTyping();
    return new Promise((resolve) => {
        removeTyping();
        
        const wrapper = document.createElement('div');
        wrapper.classList.add('message-wrapper');
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', 'ai-message');
        wrapper.appendChild(messageDiv);
        chatMessages.appendChild(wrapper);

        let index = 0;
        let currentText = "";
        const words = fullText.split(" ");
        
        function stream() {
            if (index < words.length) {
                currentText += words[index] + " ";
                messageDiv.innerHTML = marked.parse(currentText);
                index++;
                autoScroll();
                setTimeout(stream, 35); 
            } else {
                resolve();
            }
        }
        stream();
    });
}

// API Pipeline Connection
async function getAIResponse(userMessage) {
    chatHistory.push({ role: 'user', content: userMessage });

    const messages = [
        { role: 'system', content: NEXUS_SYSTEM_PROMPT },
        ...chatHistory
    ];

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + GROQ_API_KEY
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                max_tokens: 1000,
                temperature: 0.7,
                messages: messages
            })
        });

        if (!response.ok) {
            chatHistory.pop();
            return '### Engine Warning\nUnable to pull data stream. Check API constraints.';
        }

        const data = await response.json();
        const reply = data.choices[0].message.content;

        chatHistory.push({ role: 'assistant', content: reply });
        return reply;

    } catch (error) {
        chatHistory.pop();
        return '### Network Fault\nConnection disrupted. Secure your local configuration and retry.';
    }
}

// Execution Handlers
async function handleSendMessage() {
    const messageText = chatInput.value.trim();
    if (!messageText) return;

    chatInput.value = '';
    chatInput.disabled = true;
    sendBtn.disabled = true;

    appendMessage(messageText, 'user');
    showTyping();

    const response = await getAIResponse(messageText);
    
    removeTyping();
    await streamAIResponse(response);

    chatInput.disabled = false;
    sendBtn.disabled = false;
    chatInput.focus();
}

sendBtn.addEventListener('click', handleSendMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSendMessage();
});