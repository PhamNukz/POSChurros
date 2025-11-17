// Inventory Management Module for Clover

const Inventory = {
    products: {
        guantes: 'Guantes',
        pantalones: 'Pantalones',
        chalecos: 'Chalecos Reflectantes'
    },
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],

    init() {
        // Initialize inventory if not exists
        if (!localStorage.getItem('clover_inventory')) {
            const defaultInventory = {};
            Object.keys(this.products).forEach(product => {
                defaultInventory[product] = {};
                this.sizes.forEach(size => {
                    defaultInventory[product][size] = 0;
                });
            });
            localStorage.setItem('clover_inventory', JSON.stringify(defaultInventory));
        }

        // Initialize movements if not exists
        if (!localStorage.getItem('clover_movements')) {
            localStorage.setItem('clover_movements', JSON.stringify([]));
        }
    },

    getInventory() {
        return JSON.parse(localStorage.getItem('clover_inventory'));
    },

    saveInventory(inventory) {
        localStorage.setItem('clover_inventory', JSON.stringify(inventory));
    },

    addStock(product, size, quantity) {
        const inventory = this.getInventory();
        if (inventory[product] && inventory[product][size] !== undefined) {
            inventory[product][size] += parseInt(quantity);
            this.saveInventory(inventory);
            return true;
        }
        return false;
    },

    removeStock(product, size, quantity) {
        const inventory = this.getInventory();
        if (inventory[product] && inventory[product][size] >= quantity) {
            inventory[product][size] -= parseInt(quantity);
            this.saveInventory(inventory);
            return true;
        }
        return false;
    },

    checkAvailability(product, size, quantity) {
        const inventory = this.getInventory();
        return inventory[product] && inventory[product][size] >= quantity;
    },

    getMovements() {
        return JSON.parse(localStorage.getItem('clover_movements'));
    },

    saveMovement(movement) {
        const movements = this.getMovements();
        movement.id = Date.now();
        movement.timestamp = new Date().toISOString();
        movement.registeredBy = Auth.getCurrentUser()?.name || 'Sistema';
        movements.unshift(movement); // Add to beginning
        localStorage.setItem('clover_movements', JSON.stringify(movements));
    },

    processDelivery(employeeName, employeeId, items, notes) {
        // Check availability for all items first
        for (const item of items) {
            if (!this.checkAvailability(item.product, item.size, item.quantity)) {
                return {
                    success: false,
                    message: `Stock insuficiente para ${this.products[item.product]} talla ${item.size}`
                };
            }
        }

        // Process all items
        for (const item of items) {
            this.removeStock(item.product, item.size, item.quantity);
        }

        // Record movement
        const movement = {
            type: 'delivery',
            employeeName,
            employeeId,
            items: items.map(item => ({
                product: this.products[item.product],
                productKey: item.product,
                size: item.size,
                quantity: item.quantity
            })),
            notes
        };

        this.saveMovement(movement);

        return {
            success: true,
            message: 'Entrega registrada correctamente'
        };
    },

    formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

// Initialize inventory on load
Inventory.init();
