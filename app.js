const API_URL = 'https://api.escuelajs.co/api/v1/products';
let allProducts = []; // Store all products for filtering
let filteredProducts = []; // Store filtered products for pagination
let currentPage = 1;
let itemsPerPage = 10;
let currentSort = { column: null, direction: 'asc' }; // Track current sort state

// Fetch products from API
async function fetchProducts() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const tableContainer = document.getElementById('tableContainer');
    
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const products = await response.json();
        
        // Hide loading spinner
        loading.classList.add('d-none');
        
        if (products.length === 0) {
            error.textContent = 'No products found.';
            error.classList.remove('d-none');
            return;
        }
        
        // Store products and display
        allProducts = products;
        filteredProducts = products;
        displayPage();
        tableContainer.classList.remove('d-none');
        document.getElementById('searchContainer').classList.remove('d-none');
        
        // Setup search functionality
        setupSearch();
        
        // Setup pagination controls
        setupPaginationControls();
        
        // Setup sorting
        setupSorting();
        
        // Setup export button
        setupExportButton();
        
    } catch (err) {
        loading.classList.add('d-none');
        error.textContent = `Error loading products: ${err.message}`;
        error.classList.remove('d-none');
    }
}

// Display products in table
function displayProducts(products) {
    const tableBody = document.getElementById('productTableBody');
    tableBody.innerHTML = '';
    
    products.forEach(product => {
        const row = document.createElement('tr');
        
        // Add click event to open modal
        row.style.cursor = 'pointer';
        row.addEventListener('click', function() {
            showProductDetail(product);
        });
        
        // Add tooltip with description on hover
        if (product.description) {
            row.setAttribute('data-bs-toggle', 'tooltip');
            row.setAttribute('data-bs-placement', 'top');
            row.setAttribute('title', product.description);
        }
        
        // ID
        const idCell = document.createElement('td');
        idCell.textContent = product.id;
        row.appendChild(idCell);
        
        // Title
        const titleCell = document.createElement('td');
        titleCell.textContent = product.title;
        row.appendChild(titleCell);
        
        // Price
        const priceCell = document.createElement('td');
        priceCell.textContent = `$${product.price}`;
        row.appendChild(priceCell);
        
        // Category
        const categoryCell = document.createElement('td');
        categoryCell.textContent = product.category?.name || 'N/A';
        row.appendChild(categoryCell);
        
        // Images
        const imagesCell = document.createElement('td');
        if (product.images && product.images.length > 0) {
            const img = document.createElement('img');
            img.src = product.images[0];
            img.alt = product.title;
            img.className = 'img-thumbnail';
            img.style.maxWidth = '100px';
            img.style.maxHeight = '100px';
            imagesCell.appendChild(img);
        } else {
            imagesCell.textContent = 'No image';
        }
        row.appendChild(imagesCell);
        
        tableBody.appendChild(row);
    });
    
    // Initialize Bootstrap tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Setup search functionality
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase().trim();
        
        if (searchTerm === '') {
            // Show all products if search is empty
            filteredProducts = allProducts;
        } else {
            // Filter products by title
            filteredProducts = allProducts.filter(product => 
                product.title.toLowerCase().includes(searchTerm)
            );
        }
        
        currentPage = 1; // Reset to first page
        displayPage();
    });
}

// Setup pagination controls
function setupPaginationControls() {
    const itemsPerPageSelect = document.getElementById('itemsPerPage');
    
    itemsPerPageSelect.addEventListener('change', function(e) {
        itemsPerPage = parseInt(e.target.value);
        currentPage = 1; // Reset to first page
        displayPage();
    });
}

// Setup sorting functionality
function setupSorting() {
    const sortableHeaders = document.querySelectorAll('.sortable');
    
    sortableHeaders.forEach(header => {
        header.style.cursor = 'pointer';
        header.addEventListener('click', function() {
            const column = this.dataset.column;
            
            // Toggle direction if same column, otherwise set to ascending
            if (currentSort.column === column) {
                currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
            } else {
                currentSort.column = column;
                currentSort.direction = 'asc';
            }
            
            // Update sort icons
            updateSortIcons();
            
            // Apply sort
            sortProducts();
            
            // Reset to first page and display
            currentPage = 1;
            displayPage();
        });
    });
}

// Update sort icons in headers
function updateSortIcons() {
    const sortableHeaders = document.querySelectorAll('.sortable');
    
    sortableHeaders.forEach(header => {
        const icon = header.querySelector('.sort-icon');
        const column = header.dataset.column;
        
        if (column === currentSort.column) {
            icon.textContent = currentSort.direction === 'asc' ? '▲' : '▼';
        } else {
            icon.textContent = '⇅';
        }
    });
}

// Sort products
function sortProducts() {
    if (!currentSort.column) return;
    
    filteredProducts.sort((a, b) => {
        let valueA, valueB;
        
        if (currentSort.column === 'title') {
            valueA = a.title.toLowerCase();
            valueB = b.title.toLowerCase();
        } else if (currentSort.column === 'price') {
            valueA = a.price;
            valueB = b.price;
        }
        
        if (valueA < valueB) {
            return currentSort.direction === 'asc' ? -1 : 1;
        }
        if (valueA > valueB) {
            return currentSort.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });
}

// Display current page
function displayPage() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageProducts = filteredProducts.slice(startIndex, endIndex);
    
    displayProducts(pageProducts);
    updatePaginationInfo();
    renderPagination();
}

// Update pagination info
function updatePaginationInfo() {
    const totalItems = filteredProducts.length;
    const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);
    
    document.getElementById('paginationInfo').textContent = 
        `Hiển thị ${startItem}-${endItem} của ${totalItems} sản phẩm`;
}

// Render pagination buttons
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" data-page="${currentPage - 1}">Trước</a>`;
    paginationContainer.appendChild(prevLi);
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" data-page="${i}">${i}</a>`;
        paginationContainer.appendChild(li);
    }
    
    // Next button
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" data-page="${currentPage + 1}">Sau</a>`;
    paginationContainer.appendChild(nextLi);
    
    // Add click event listeners
    paginationContainer.querySelectorAll('a.page-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            if (!this.parentElement.classList.contains('disabled')) {
                currentPage = parseInt(this.dataset.page);
                displayPage();
            }
        });
    });
}

// Export current page to CSV
function exportToCSV() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentPageProducts = filteredProducts.slice(startIndex, endIndex);
    
    if (currentPageProducts.length === 0) {
        alert('Không có dữ liệu để export!');
        return;
    }
    
    // Create CSV header
    const headers = ['ID', 'Title', 'Price', 'Category', 'Description', 'Image URL'];
    let csvContent = headers.join(',') + '\n';
    
    // Add data rows
    currentPageProducts.forEach(product => {
        const row = [
            product.id,
            `"${(product.title || '').replace(/"/g, '""')}"`, // Escape quotes
            product.price,
            `"${(product.category?.name || 'N/A').replace(/"/g, '""')}"`,
            `"${(product.description || '').replace(/"/g, '""')}"`,
            product.images && product.images.length > 0 ? product.images[0] : 'N/A'
        ];
        csvContent += row.join(',') + '\n';
    });
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `products_page_${currentPage}_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Setup export button
function setupExportButton() {
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToCSV);
    }
}

// Show product detail in modal
function showProductDetail(product) {
    // Store current product for editing
    window.currentProduct = product;
    
    // Populate view mode
    document.getElementById('modalId').textContent = product.id;
    document.getElementById('modalTitle').textContent = product.title;
    document.getElementById('modalPrice').textContent = `$${product.price}`;
    document.getElementById('modalCategory').textContent = product.category?.name || 'N/A';
    document.getElementById('modalDescription').textContent = product.description || 'Không có mô tả';
    
    // Set main image
    if (product.images && product.images.length > 0) {
        document.getElementById('modalImage').src = product.images[0];
        
        // Show image gallery
        const gallery = document.getElementById('modalImageGallery');
        gallery.innerHTML = '';
        product.images.slice(1, 5).forEach(imgUrl => {
            const img = document.createElement('img');
            img.src = imgUrl;
            img.className = 'img-thumbnail';
            img.style.width = '80px';
            img.style.height = '80px';
            img.style.objectFit = 'cover';
            img.style.cursor = 'pointer';
            img.addEventListener('click', function() {
                document.getElementById('modalImage').src = imgUrl;
            });
            gallery.appendChild(img);
        });
    }
    
    // Populate edit form
    document.getElementById('editId').value = product.id;
    document.getElementById('editTitle').value = product.title;
    document.getElementById('editPrice').value = product.price;
    document.getElementById('editDescription').value = product.description || '';
    
    // Reset to view mode
    document.getElementById('viewMode').classList.remove('d-none');
    document.getElementById('editMode').classList.add('d-none');
    document.getElementById('editBtn').classList.remove('d-none');
    document.getElementById('saveBtn').classList.add('d-none');
    document.getElementById('cancelBtn').classList.add('d-none');
    document.getElementById('updateStatus').classList.add('d-none');
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
}

// Toggle between view and edit mode
function toggleEditMode() {
    const viewMode = document.getElementById('viewMode');
    const editMode = document.getElementById('editMode');
    const editBtn = document.getElementById('editBtn');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const updateStatus = document.getElementById('updateStatus');
    
    if (viewMode.classList.contains('d-none')) {
        // Switch to view mode
        viewMode.classList.remove('d-none');
        editMode.classList.add('d-none');
        editBtn.classList.remove('d-none');
        saveBtn.classList.add('d-none');
        cancelBtn.classList.add('d-none');
        updateStatus.classList.add('d-none');
    } else {
        // Switch to edit mode
        viewMode.classList.add('d-none');
        editMode.classList.remove('d-none');
        editBtn.classList.add('d-none');
        saveBtn.classList.remove('d-none');
        cancelBtn.classList.remove('d-none');
        updateStatus.classList.add('d-none');
    }
}

// Save product updates via API
async function saveProduct() {
    const productId = document.getElementById('editId').value;
    const title = document.getElementById('editTitle').value;
    const price = parseFloat(document.getElementById('editPrice').value);
    const description = document.getElementById('editDescription').value;
    
    const updateStatus = document.getElementById('updateStatus');
    const saveBtn = document.getElementById('saveBtn');
    
    // Validate
    if (!title || !price) {
        updateStatus.className = 'alert alert-danger mt-3';
        updateStatus.textContent = 'Vui lòng điền đầy đủ thông tin!';
        updateStatus.classList.remove('d-none');
        return;
    }
    
    // Disable save button
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Đang lưu...';
    
    try {
        // Get current product to preserve category and images
        const currentProduct = window.currentProduct;
        
        const response = await fetch(`${API_URL}/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                price: price,
                description: description,
                categoryId: currentProduct.category?.id || 1,
                images: currentProduct.images || []
            })
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Cập nhật thất bại: ${response.status} - ${errorData}`);
        }
        
        const updatedProduct = await response.json();
        
        // Update in local data
        const productIndex = allProducts.findIndex(p => p.id == productId);
        if (productIndex !== -1) {
            allProducts[productIndex].title = title;
            allProducts[productIndex].price = price;
            allProducts[productIndex].description = description;
            
            // Update filtered products
            const filteredIndex = filteredProducts.findIndex(p => p.id == productId);
            if (filteredIndex !== -1) {
                filteredProducts[filteredIndex].title = title;
                filteredProducts[filteredIndex].price = price;
                filteredProducts[filteredIndex].description = description;
            }
            
            // Refresh current page
            displayPage();
        }
        
        // Show success message
        updateStatus.className = 'alert alert-success mt-3';
        updateStatus.textContent = 'Cập nhật thành công!';
        updateStatus.classList.remove('d-none');
        
        // Switch back to view mode after 1 second
        setTimeout(() => {
            toggleEditMode();
            // Update view mode with new data
            document.getElementById('modalTitle').textContent = title;
            document.getElementById('modalPrice').textContent = `$${price}`;
            document.getElementById('modalDescription').textContent = description || 'Không có mô tả';
        }, 1000);
        
    } catch (error) {
        updateStatus.className = 'alert alert-danger mt-3';
        
        // Handle specific error cases
        if (error.message.includes('EntityNotFoundError') || error.message.includes('404')) {
            updateStatus.innerHTML = `
                <strong>Lỗi:</strong> Sản phẩm không tồn tại hoặc đã bị xóa.<br>
                <small>Vui lòng làm mới trang để cập nhật danh sách sản phẩm.</small>
            `;
        } else if (error.message.includes('400')) {
            updateStatus.innerHTML = `
                <strong>Lỗi:</strong> API không hỗ trợ cập nhật sản phẩm này.<br>
                <small>Đây là API demo nên một số sản phẩm không thể chỉnh sửa. Thay đổi đã được lưu cục bộ trên trang này.</small>
            `;
            
            // Still update local data even if API fails
            const productIndex = allProducts.findIndex(p => p.id == productId);
            if (productIndex !== -1) {
                allProducts[productIndex].title = title;
                allProducts[productIndex].price = price;
                allProducts[productIndex].description = description;
                
                const filteredIndex = filteredProducts.findIndex(p => p.id == productId);
                if (filteredIndex !== -1) {
                    filteredProducts[filteredIndex].title = title;
                    filteredProducts[filteredIndex].price = price;
                    filteredProducts[filteredIndex].description = description;
                }
                
                displayPage();
                
                // Update view
                document.getElementById('modalTitle').textContent = title;
                document.getElementById('modalPrice').textContent = `$${price}`;
                document.getElementById('modalDescription').textContent = description || 'Không có mô tả';
            }
        } else {
            updateStatus.textContent = `Lỗi: ${error.message}`;
        }
        
        updateStatus.classList.remove('d-none');
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Lưu';
    }
}

// Create new product via API
async function createProduct() {
    const title = document.getElementById('createTitle').value.trim();
    const price = parseFloat(document.getElementById('createPrice').value);
    const description = document.getElementById('createDescription').value.trim();
    const categoryId = parseInt(document.getElementById('createCategoryId').value);
    const imagesText = document.getElementById('createImages').value.trim();
    
    const createStatus = document.getElementById('createStatus');
    const createBtn = document.querySelector('#createModal .btn-primary');
    
    // Validate
    if (!title || !price || !categoryId || !imagesText) {
        createStatus.className = 'alert alert-danger mt-3';
        createStatus.textContent = 'Vui lòng điền đầy đủ các trường bắt buộc!';
        createStatus.classList.remove('d-none');
        return;
    }
    
    // Parse images (one URL per line)
    const images = imagesText.split('\n').map(url => url.trim()).filter(url => url.length > 0);
    
    if (images.length === 0) {
        createStatus.className = 'alert alert-danger mt-3';
        createStatus.textContent = 'Vui lòng nhập ít nhất một URL ảnh!';
        createStatus.classList.remove('d-none');
        return;
    }
    
    // Disable create button
    createBtn.disabled = true;
    createBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Đang tạo...';
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                price: price,
                description: description,
                categoryId: categoryId,
                images: images
            })
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Tạo sản phẩm thất bại: ${response.status} - ${errorData}`);
        }
        
        const newProduct = await response.json();
        
        // Add to local data
        allProducts.unshift(newProduct); // Add to beginning
        filteredProducts.unshift(newProduct);
        
        // Reset to first page and display
        currentPage = 1;
        displayPage();
        
        // Show success message
        createStatus.className = 'alert alert-success mt-3';
        createStatus.textContent = 'Tạo sản phẩm thành công!';
        createStatus.classList.remove('d-none');
        
        // Reset form and close modal after 1 second
        setTimeout(() => {
            document.getElementById('createForm').reset();
            document.getElementById('createCategoryId').value = '1';
            createStatus.classList.add('d-none');
            bootstrap.Modal.getInstance(document.getElementById('createModal')).hide();
        }, 1500);
        
    } catch (error) {
        createStatus.className = 'alert alert-danger mt-3';
        createStatus.innerHTML = `<strong>Lỗi:</strong> ${error.message}`;
        createStatus.classList.remove('d-none');
    } finally {
        createBtn.disabled = false;
        createBtn.textContent = 'Tạo sản phẩm';
    }
}

// Load products when page loads
document.addEventListener('DOMContentLoaded', fetchProducts);
