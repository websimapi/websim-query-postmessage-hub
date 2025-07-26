import messageHandler from './message-handler.js';

class IframeManager {
    constructor() {
        this.iframes = new Map();
        this.counter = 0;
    }

    create(config = {}) {
        const id = `iframe-${++this.counter}`;
        const wrapper = document.createElement('div');
        wrapper.className = 'iframe-wrapper';
        wrapper.id = `wrapper-${id}`;

        const iframe = document.createElement('iframe');
        iframe.id = id;
        iframe.title = `iframe-${this.counter}`;
        
        const src = config.src || 'iframe-content.html';
        const params = new URLSearchParams({
            parentId: window.location.origin,
            ...config.params
        });
        
        iframe.src = `${src}?${params}`;
        iframe.allow = 'accelerometer; camera; encrypted-media; geolocation; gyroscope; microphone';

        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn close-btn';
        closeBtn.textContent = '×';
        closeBtn.onclick = () => this.remove(id);

        wrapper.appendChild(iframe);
        wrapper.appendChild(closeBtn);

        this.iframes.set(id, {
            element: iframe,
            wrapper,
            config
        });

        return { id, element: iframe, wrapper };
    }

    addToContainer(containerId = 'iframe-container') {
        const container = document.getElementById(containerId);
        if (!container) return null;

        const { id, wrapper } = this.create();
        container.appendChild(wrapper);

        return id;
    }

    get(id) {
        return this.iframes.get(id);
    }

    send(id, data) {
        const iframe = this.iframes.get(id);
        if (iframe) {
            messageHandler.sendToChild(iframe.element, data);
        }
    }

    broadcast(data) {
        this.iframes.forEach((iframe) => {
            messageHandler.sendToChild(iframe.element, data);
        });
    }

    remove(id) {
        const iframe = this.iframes.get(id);
        if (iframe) {
            iframe.wrapper.remove();
            this.iframes.delete(id);
        }
    }

    clear() {
        this.iframes.forEach((iframe) => {
            iframe.wrapper.remove();
        });
        this.iframes.clear();
    }
}

export default new IframeManager();

