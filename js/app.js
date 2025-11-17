// Main Application Module for Clover Inventory System

const App = {
    init() {
        this.setupTabs();
        this.setupInventoryTab();
        this.setupDeliveryTab();
        this.setupMovementsTab();
        this.renderInventory();
        this.renderMovements();
    },

    // Tab Navigation
    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active from all
                tabBtns.forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

                // Add active to clicked
                btn.classList.add('active');
                const tabId = btn.getAttribute('data-tab') + '-tab';
                document.getElementById(tabId).classList.add('active');
            });
        });
    },

    // Inventory Tab
    setupInventoryTab() {
        const addStockForm = document.getElementById('addStockForm');
        if (addStockForm) {
            addStockForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const product = document.getElementById('addProduct').value;
                const size = document.getElementById('addSize').value;
                const quantity = parseInt(document.getElementById('addQuantity').value);

                if (Inventory.addStock(product, size, quantity)) {
                    this.showNotification('Stock agregado correctamente', 'success');
                    this.renderInventory();
                    addStockForm.reset();
                } else {
                    this.showNotification('Error al agregar stock', 'error');
                }
            });
        }
    },

    renderInventory() {
        const grid = document.getElementById('inventoryGrid');
        if (!grid) return;

        const inventory = Inventory.getInventory();
        grid.innerHTML = '';

        Object.keys(Inventory.products).forEach(productKey => {
            const productName = Inventory.products[productKey];
            const card = document.createElement('div');
            card.className = 'product-card';

            let sizesHtml = '<div class="size-grid">';
            Inventory.sizes.forEach(size => {
                const qty = inventory[productKey][size];
                let statusClass = '';
                if (qty === 0) {
                    statusClass = 'out-of-stock';
                } else if (qty <= 5) {
                    statusClass = 'low-stock';
                }

                sizesHtml += `
                    <div class="size-item ${statusClass}">
                        <span class="size-label">${size}</span>
                        <span class="size-quantity">${qty}</span>
                    </div>
                `;
            });
            sizesHtml += '</div>';

            card.innerHTML = `
                <h3>${productName}</h3>
                ${sizesHtml}
            `;

            grid.appendChild(card);
        });
    },

    // Delivery Tab
    setupDeliveryTab() {
        const addItemBtn = document.getElementById('addItemBtn');
        const deliveryForm = document.getElementById('deliveryForm');

        if (addItemBtn) {
            addItemBtn.addEventListener('click', () => this.addDeliveryItem());
        }

        if (deliveryForm) {
            deliveryForm.addEventListener('submit', (e) => this.handleDelivery(e));

            // Setup remove buttons for initial item
            this.setupRemoveButtons();
        }
    },

    addDeliveryItem() {
        const itemsList = document.getElementById('deliveryItemsList');
        const newItem = document.createElement('div');
        newItem.className = 'delivery-item';
        newItem.innerHTML = `
            <select class="delivery-product" required>
                <option value="">Producto</option>
                <option value="guantes">Guantes</option>
                <option value="pantalones">Pantalones</option>
                <option value="chalecos">Chalecos Reflectantes</option>
            </select>
            <select class="delivery-size" required>
                <option value="">Talla</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
            </select>
            <input type="number" class="delivery-quantity" placeholder="Cantidad" min="1" required>
            <button type="button" class="btn-remove-item">X</button>
        `;
        itemsList.appendChild(newItem);
        this.setupRemoveButtons();
    },

    setupRemoveButtons() {
        document.querySelectorAll('.btn-remove-item').forEach(btn => {
            btn.onclick = (e) => {
                const items = document.querySelectorAll('.delivery-item');
                if (items.length > 1) {
                    e.target.closest('.delivery-item').remove();
                } else {
                    this.showNotification('Debe haber al menos un artículo', 'warning');
                }
            };
        });
    },

    handleDelivery(e) {
        e.preventDefault();

        const employeeName = document.getElementById('employeeName').value.trim();
        const employeeId = document.getElementById('employeeId').value.trim();
        const notes = document.getElementById('deliveryNotes').value.trim();

        // Collect items
        const items = [];
        const itemElements = document.querySelectorAll('.delivery-item');

        for (const itemEl of itemElements) {
            const product = itemEl.querySelector('.delivery-product').value;
            const size = itemEl.querySelector('.delivery-size').value;
            const quantity = parseInt(itemEl.querySelector('.delivery-quantity').value);

            if (!product || !size || !quantity) {
                this.showNotification('Por favor complete todos los campos de los artículos', 'error');
                return;
            }

            items.push({ product, size, quantity });
        }

        // Process delivery
        const result = Inventory.processDelivery(employeeName, employeeId, items, notes);

        if (result.success) {
            this.showNotification(result.message, 'success');
            this.renderInventory();
            this.renderMovements();

            // Reset form
            document.getElementById('deliveryForm').reset();
            const itemsList = document.getElementById('deliveryItemsList');
            itemsList.innerHTML = `
                <div class="delivery-item">
                    <select class="delivery-product" required>
                        <option value="">Producto</option>
                        <option value="guantes">Guantes</option>
                        <option value="pantalones">Pantalones</option>
                        <option value="chalecos">Chalecos Reflectantes</option>
                    </select>
                    <select class="delivery-size" required>
                        <option value="">Talla</option>
                        <option value="S">S</option>
                        <option value="M">M</option>
                        <option value="L">L</option>
                        <option value="XL">XL</option>
                        <option value="XXL">XXL</option>
                    </select>
                    <input type="number" class="delivery-quantity" placeholder="Cantidad" min="1" required>
                    <button type="button" class="btn-remove-item">X</button>
                </div>
            `;
            this.setupRemoveButtons();
        } else {
            this.showNotification(result.message, 'error');
        }
    },

    // Movements Tab
    setupMovementsTab() {
        const searchInput = document.getElementById('searchMovements');
        const dateFilter = document.getElementById('filterDate');
        const clearBtn = document.getElementById('clearFilters');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterMovements());
        }

        if (dateFilter) {
            dateFilter.addEventListener('change', () => this.filterMovements());
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                dateFilter.value = '';
                this.renderMovements();
            });
        }
    },

    renderMovements(movements = null) {
        const list = document.getElementById('movementsList');
        if (!list) return;

        const data = movements || Inventory.getMovements();

        if (data.length === 0) {
            list.innerHTML = '<div class="no-movements">No hay movimientos registrados</div>';
            return;
        }

        list.innerHTML = '';
        data.forEach(movement => {
            const card = document.createElement('div');
            card.className = 'movement-card';

            let itemsHtml = '';
            movement.items.forEach(item => {
                itemsHtml += `<span class="movement-item">${item.product} - ${item.size} (x${item.quantity})</span>`;
            });

            card.innerHTML = `
                <div class="movement-header">
                    <div>
                        <h4>${movement.employeeName}</h4>
                        <small>ID: ${movement.employeeId}</small>
                    </div>
                    <div class="movement-date">${Inventory.formatDate(movement.timestamp)}</div>
                </div>
                <div class="movement-items">${itemsHtml}</div>
                <div><small>Registrado por: ${movement.registeredBy}</small></div>
                ${movement.notes ? `<div class="movement-notes">Notas: ${movement.notes}</div>` : ''}
            `;

            list.appendChild(card);
        });
    },

    filterMovements() {
        const searchTerm = document.getElementById('searchMovements').value.toLowerCase();
        const dateFilter = document.getElementById('filterDate').value;

        let movements = Inventory.getMovements();

        if (searchTerm) {
            movements = movements.filter(m =>
                m.employeeName.toLowerCase().includes(searchTerm) ||
                m.employeeId.toLowerCase().includes(searchTerm)
            );
        }

        if (dateFilter) {
            movements = movements.filter(m => {
                const movementDate = new Date(m.timestamp).toISOString().split('T')[0];
                return movementDate === dateFilter;
            });
        }

        this.renderMovements(movements);
    },

    // Notifications
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        if (!notification) return;

        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.style.display = 'block';

        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }
};

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => App.init());
