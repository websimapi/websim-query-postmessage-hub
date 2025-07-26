import queryHandler from './query-handler.js';
import messageHandler from './message-handler.js';
import iframeManager from './iframe-manager.js';

class App {
    constructor() {
        this.init();
    }

    init() {
        this.setupQueryDisplay();
        this.setupMessageHandling();
        this.setupUI();
        this.checkForIframeContext();
    }

    setupQueryDisplay() {
        const display = document.getElementById('query-display');
        const refreshBtn = document.getElementById('refresh-params');

        const renderParams = () => {
            const params = queryHandler.getAllParams();
            const entries = Object.entries(params);

            if (entries.length === 0) {
                display.innerHTML = '<p class="no-params">No query parameters detected</p>';
                return;
            }

            display.innerHTML = entries.map(([key, value]) => `
                <div class="query-item">
                    <span class="query-key">${key}:</span>
                    <span class="query-value">${JSON.stringify(value)}</span>
                </div>
            `).join('');
        };

        renderParams();
        refreshBtn.addEventListener('click', renderParams);
    }

    setupMessageHandling() {
        const messagesLog = document.getElementById('messages-log');
        const sendBtn = document.getElementById('send-message');

        const addMessage = (data) => {
            const noMessages = messagesLog.querySelector('.no-messages');
            if (noMessages) {
                messagesLog.innerHTML = '';
            }

            const messageEl = document.createElement('div');
            messageEl.className = 'message-item';
            messageEl.innerHTML = `
                <div class="message-content">${JSON.stringify(data.data, null, 2)}</div>
                <div class="message-timestamp">${new Date(data.timestamp).toLocaleTimeString()}</div>
            `;
            
            messagesLog.insertBefore(messageEl, messagesLog.firstChild);
        };

        messageHandler.on('message', addMessage);

        sendBtn.addEventListener('click', () => {
            const testData = {
                type: 'test',
                message: 'Hello from parent!',
                timestamp: Date.now(),
                queryParams: queryHandler.getAllParams()
            };

            iframeManager.broadcast(testData);
        });
    }

    setupUI() {
        const createBtn = document.getElementById('create-iframe');
        const sendBtn = document.getElementById('send-message');

        createBtn.addEventListener('click', () => {
            const iframeId = iframeManager.addToContainer();
            if (iframeId) {
                sendBtn.disabled = false;
            }
        });
    }

    checkForIframeContext() {
        if (window.parent !== window) {
            document.body.classList.add('iframe-context');
            
            const params = new URLSearchParams(window.location.search);
            const parentId = params.get('parentId');
            
            if (parentId) {
                messageHandler.sendToParent({
                    type: 'iframe-ready',
                    queryParams: queryHandler.getAllParams(),
                    url: window.location.href
                });
            }
        }
    }
}

new App();

