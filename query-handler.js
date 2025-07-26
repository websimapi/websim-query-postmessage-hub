class QueryHandler {
    constructor() {
        this.params = new URLSearchParams(window.location.search);
    }

    getAllParams() {
        const params = {};
        for (const [key, value] of this.params) {
            try {
                params[key] = JSON.parse(value);
            } catch {
                params[key] = value;
            }
        }
        return params;
    }

    getParam(key) {
        const value = this.params.get(key);
        if (!value) return null;
        
        try {
            return JSON.parse(value);
        } catch {
            return value;
        }
    }

    hasParam(key) {
        return this.params.has(key);
    }

    refresh() {
        this.params = new URLSearchParams(window.location.search);
        return this.getAllParams();
    }

    updateURL(newParams = {}) {
        const url = new URL(window.location);
        Object.entries(newParams).forEach(([key, value]) => {
            url.searchParams.set(key, JSON.stringify(value));
        });
        window.history.replaceState({}, '', url);
        this.refresh();
    }
}

export default new QueryHandler();

