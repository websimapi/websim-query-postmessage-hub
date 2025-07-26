class MessageHandler {
    constructor() {
        this.listeners = new Map();
        this.setupListener();
    }

    setupListener() {
        window.addEventListener('message', (event) => {
            this.handleMessage(event);
        });
    }

    handleMessage(event) {
        if (!this.isValidOrigin(event.origin)) {
            console.warn('Received message from unauthorized origin:', event.origin);
            return;
        }

        try {
            const data = typeof event.data === 'string' 
                ? JSON.parse(event.data) 
                : event.data;

            this.dispatch('message', {
                data,
                origin: event.origin,
                source: event.source,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.error('Failed to parse message:', error);
        }
    }

    isValidOrigin(origin) {
        return origin === window.location.origin || 
               origin === 'null' || // For file:// and sandboxed iframes
               process.env.NODE_ENV === 'development';
    }

    send(target, data, origin = '*') {
        if (!target || !target.postMessage) {
            throw new Error('Invalid message target');
        }

        const message = JSON.stringify({
            ...data,
            _timestamp: Date.now(),
            _id: Math.random().toString(36).substr(2, 9)
        });

        target.postMessage(message, origin);
    }

    sendToParent(data) {
        if (window.parent !== window) {
            this.send(window.parent, data);
        }
    }

    sendToChild(iframe, data) {
        if (iframe && iframe.contentWindow) {
            this.send(iframe.contentWindow, data);
        }
    }

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    dispatch(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Message handler error:', error);
                }
            });
        }
    }
}

export default new MessageHandler();

