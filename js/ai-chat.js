/**
 * AI对话窗口的JavaScript文件
 */

document.addEventListener('DOMContentLoaded', function() {
    initAIChat();
});

/**
 * HTML 转义，防止 XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 初始化AI聊天窗口
 */
function initAIChat() {
    const chatContainer = document.querySelector('.chat-container');
    const sendBtn = document.getElementById('send-message');
    const userInput = document.getElementById('user-input');
    const voiceBtn = document.getElementById('voice-input');

    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }

    if (userInput) {
        userInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }

    if (voiceBtn && 'webkitSpeechRecognition' in window) {
        voiceBtn.addEventListener('click', startVoiceInput);
    } else if (voiceBtn) {
        voiceBtn.style.display = 'none';
    }

    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            if (userInput) userInput.focus();
        }
    });

    initChatHistory();
}

/**
 * 发送用户消息
 */
function sendMessage() {
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');
    
    const message = userInput.value.trim();
    
    // 如果消息为空，不处理
    if (!message) {
        return;
    }
    
    // 添加用户消息到聊天窗口
    addUserMessage(message);
    
    // 清空输入框
    userInput.value = '';
    
    // 滚动到最新消息
    scrollToBottom();
    
    // 显示AI思考状态
    showTypingIndicator();
    
    // 调用百炼或Gemini获取回复（优先百炼）
    fetchBailianOrGeminiResponse(message)
        .then(aiResponse => {
            // 移除输入指示器
            removeTypingIndicator();
            
            // 添加AI回复到聊天窗口
            addAIMessage(aiResponse);
            
            // 保存聊天历史
            saveChatHistory(message, aiResponse);
            
            // 滚动到最新消息
            scrollToBottom();
        })
        .catch(error => {
            // 移除输入指示器
            removeTypingIndicator();
            
            // 显示错误消息
            addAIMessage(`<p>很抱歉，我暂时无法回答您的问题。错误信息：${error.message}</p>`);
            console.error('Gemini API错误:', error);
            
            // 滚动到最新消息
            scrollToBottom();
        });
}

/**
 * 调用 百炼(优先)/Gemini API 获取回复 (通过代理服务器)
 * @param {string} userMessage - 用户消息
 * @returns {Promise<string>} AI回复内容的Promise
 */
async function fetchBailianOrGeminiResponse(userMessage) {
    try {
        // 先尝试百炼
        let response = await fetch('/api/bailian', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: userMessage
            })
        });
        
        if (!response.ok) {
            // 若百炼不可用，则回退到Gemini
            response = await fetch('/api/gemini', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMessage })
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '请求失败');
            }
        }
        
        const data = await response.json();
        
        // 兼容两种返回结构：
        // 1) 百炼 OpenAI兼容: { choices: [ { message: { content } } ] }
        // 2) Gemini generateContent: { candidates[0].content.parts[0].text }
        let responseText = '';
        if (data && Array.isArray(data.choices) && data.choices.length > 0) {
            responseText = data.choices[0]?.message?.content || '';
        } else if (data.candidates && data.candidates.length > 0 && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts.length > 0) {
            responseText = data.candidates[0].content.parts[0].text || '';
        }

        if (responseText) {
            responseText = responseText.replace(/\n/g, '<br>');
            return responseText;
        }

        console.warn('API返回格式异常，使用本地备用回复');
        return generateLocalResponse(userMessage);
    } catch (error) {
        console.error('Gemini API调用失败:', error);
        // 发生错误时，使用本地备用回复
        console.warn('由于API错误，使用本地备用回复');
        return generateLocalResponse(userMessage);
    }
}

/**
 * 备用的本地响应生成函数，当API调用失败时使用
 * @param {string} userMessage - 用户消息
 * @returns {string} AI回复内容
 */
function generateLocalResponse(userMessage) {
    // 简单的关键词匹配回复，作为API调用失败的备用方案
    const lowerMessage = userMessage.toLowerCase();
    
    // 检查是否包含预设的问题关键词
    if (lowerMessage.includes('租金') || lowerMessage.includes('商业地产')) {
        return `
            根据最新数据分析，当前商业地产租金走势呈现以下特点：<br><br>
            <strong>核心商圈：</strong>一线城市核心商圈租金稳中有升，平均增幅3.5%。<br>
            <strong>新兴商圈：</strong>受新零售业态影响，客流量大的新兴商圈租金涨幅超过5%。<br>
            <strong>区域差异：</strong>华东和华南地区商业地产活跃度高于华北地区。<br><br>
            建议关注：新型体验式商业、线上线下融合的零售业态正成为市场热点。
        `;
    } else if (lowerMessage.includes('政策') || lowerMessage.includes('解读')) {
        return `
            近期关键房地产政策解读：<br><br>
            <strong>《关于优化房地产市场发展的若干措施》：</strong><br>
            1. 放宽部分城市限购政策，特别是对改善型需求。<br>
            2. 降低首付比例和贷款利率，减轻购房者负担。<br>
            3. 新增项目审批适度加快，但仍坚持"房住不炒"底线。<br><br>
            这些政策表明政府正采取更灵活的调控方式，稳定市场预期，防范系统性风险。
        `;
    } else if (lowerMessage.includes('机电') || lowerMessage.includes('设计创新') || lowerMessage.includes('智能')) {
        return `
            机电设计领域的创新点主要集中在：<br><br>
            <strong>节能减排：</strong>采用高效能源系统，如地源热泵、蓄冷蓄热、光伏一体化等技术。<br>
            <strong>智能控制：</strong>基于物联网的设备联动和AI预测性维护，大幅降低能耗和故障率。<br>
            <strong>弹性设计：</strong>应对未来不确定性的可重构机电系统，提高建筑使用寿命。<br><br>
            值得注意的是，BIM+数字孪生技术正全面应用于机电设计阶段，实现全生命周期管理。
        `;
    } else if (lowerMessage.includes('绿色') || lowerMessage.includes('建筑')) {
        return `
            绿色建筑发展趋势分析：<br><br>
            <strong>政策导向：</strong>《建筑节能与绿色建筑发展"十四五"规划》明确提出绿色建筑占比目标。<br>
            <strong>技术路线：</strong>被动式设计优先，主动式技术辅助，可再生能源深度利用。<br>
            <strong>市场趋势：</strong>绿色建筑评级项目数量年增30%，高星级项目溢价能力明显。<br><br>
            建议关注装配式与绿色建筑的融合发展，这将是未来的主流方向。
        `;
    } else if (lowerMessage.includes('你好') || lowerMessage.includes('嗨') || lowerMessage.includes('在吗')) {
        return `
            您好！我是您的房地产AI助手，很高兴为您服务。<br><br>
            我可以提供以下方面的帮助：<br>
            1. 房地产市场趋势分析<br>
            2. 政策解读与建议<br>
            3. 机电设计技术咨询<br>
            4. 绿色建筑相关信息<br><br>
            请问您今天需要了解什么内容呢？
        `;
    } else {
        return `
            感谢您的提问。关于"${userMessage}"的问题，我建议从以下几个方面分析：<br><br>
            1. 市场趋势：关注区域差异性和细分市场表现。<br>
            2. 政策影响：评估最新政策对该领域的直接和间接影响。<br>
            3. 技术变革：数字化转型如何重塑传统模式。<br><br>
            您是否需要我针对其中某一方面提供更详细的分析？
        `;
    }
}

/**
 * 添加用户消息到聊天窗口
 * @param {string} message - 用户消息内容
 */
function addUserMessage(message) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;
    
    const messageElement = document.createElement('div');
    messageElement.className = 'message user-message';
    
    messageElement.innerHTML = `
        <div class="message-avatar">您</div>
        <div class="message-content">
            <p>${escapeHtml(message)}</p>
        </div>
    `;
    
    chatMessages.appendChild(messageElement);
}

/**
 * 添加AI消息到聊天窗口
 * @param {string} message - AI消息内容
 */
function addAIMessage(message) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;
    
    const messageElement = document.createElement('div');
    messageElement.className = 'message ai-message';
    
    messageElement.innerHTML = `
        <div class="message-avatar">AI</div>
        <div class="message-content">
            ${message}
        </div>
    `;
    
    chatMessages.appendChild(messageElement);
}

/**
 * 显示AI正在输入的指示器
 */
function showTypingIndicator() {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;
    
    const indicator = document.createElement('div');
    indicator.className = 'message ai-message typing-indicator';
    
    indicator.innerHTML = `
        <div class="message-avatar">AI</div>
        <div class="message-content">
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    chatMessages.appendChild(indicator);
}

/**
 * 移除AI正在输入的指示器
 */
function removeTypingIndicator() {
    const typingIndicator = document.querySelector('.typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

/**
 * 滚动聊天窗口到底部
 */
function scrollToBottom() {
    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

/**
 * 启动语音输入（如果浏览器支持）
 */
function startVoiceInput() {
    if (!('webkitSpeechRecognition' in window)) {
        console.warn('浏览器不支持语音识别');
        return;
    }
    
    const userInput = document.getElementById('user-input');
    const voiceBtn = document.getElementById('voice-input');
    
    // 更改按钮状态
    voiceBtn.classList.add('recording');
    
    const recognition = new webkitSpeechRecognition();
    recognition.lang = 'zh-CN'; // 设置语言为中文
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript;
    };
    
    recognition.onerror = function(event) {
        console.error('语音识别错误:', event.error);
        voiceBtn.classList.remove('recording');
    };
    
    recognition.onend = function() {
        voiceBtn.classList.remove('recording');
    };
    
    recognition.start();
}

/**
 * 初始化聊天历史记录功能
 */
function initChatHistory() {
    // 从localStorage加载聊天历史
    loadChatHistory();
    
    // 添加清空历史记录按钮
    addClearHistoryButton();
}

/**
 * 加载聊天历史记录
 */
function loadChatHistory() {
    const chatHistory = localStorage.getItem('chatHistory');
    if (chatHistory) {
        try {
            const history = JSON.parse(chatHistory);
            const chatMessages = document.getElementById('chat-messages');
            
            // 只保留最近的10条消息
            const recentHistory = history.slice(-10);
            
            recentHistory.forEach(message => {
                const messageElement = document.createElement('div');
                messageElement.className = `message ${message.type}-message`;

                const content = message.type === 'user'
                    ? `<p>${escapeHtml(message.content)}</p>`
                    : message.content;

                messageElement.innerHTML = `
                    <div class="message-avatar">${message.type === 'user' ? '您' : 'AI'}</div>
                    <div class="message-content">
                        ${content}
                    </div>
                `;

                chatMessages.appendChild(messageElement);
            });
            
            // 滚动到底部
            scrollToBottom();
        } catch (error) {
            console.error('加载聊天历史失败:', error);
        }
    }
}

/**
 * 保存聊天历史记录
 */
function saveChatHistory(userMessage, aiMessage) {
    const chatHistory = JSON.parse(localStorage.getItem('chatHistory') || '[]');
    
    // 添加用户消息
    chatHistory.push({
        type: 'user',
        content: userMessage,
        timestamp: new Date().toISOString()
    });
    
    // 添加AI回复
    chatHistory.push({
        type: 'ai',
        content: aiMessage,
        timestamp: new Date().toISOString()
    });
    
    // 只保留最近50条消息
    const recentHistory = chatHistory.slice(-50);
    
    localStorage.setItem('chatHistory', JSON.stringify(recentHistory));
}

/**
 * 添加清空历史记录按钮
 */
function addClearHistoryButton() {
    // 已取消清空按钮
    return;
}

/**
 * 添加消息到聊天历史
 */
function addMessageToHistory(type, content) {
    const chatHistory = JSON.parse(localStorage.getItem('chatHistory') || '[]');
    chatHistory.push({
        type: type,
        content: content,
        timestamp: new Date().toISOString()
    });
    
    // 只保留最近50条消息
    const recentHistory = chatHistory.slice(-50);
    localStorage.setItem('chatHistory', JSON.stringify(recentHistory));
} 