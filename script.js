// Основные функции конструктора комиксов

// Счетчики облачков для каждой панели
let bubbleCounters = {};

// Переменные для перетаскивания
let isDragging = false;
let isResizing = false;
let currentBubble = null;
let dragOffset = { x: 0, y: 0 };
let resizeStart = { x: 0, y: 0, width: 0, height: 0 };

// Переменные для сенсорного управления
let touchStartTime = 0;
let lastTapTime = 0;
let touchStartPos = { x: 0, y: 0 };
let isTouchDragging = false;

// Инициализация интерактивных облачков
function initInteractiveBubbles() {
    const bubbles = document.querySelectorAll('.draggable-bubble');
    
    bubbles.forEach(bubble => {
        // Перетаскивание
        bubble.addEventListener('mousedown', startDrag);
        
        // Изменение размера
        const resizeHandles = bubble.querySelectorAll('.resize-handle');
        resizeHandles.forEach(handle => {
            handle.addEventListener('mousedown', startResize);
        });
        
        // Двойной клик для смены направления хвостика
        bubble.addEventListener('dblclick', toggleTailDirection);
    });
    
    // Глобальные обработчики
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
}

// Начало перетаскивания
function startDrag(e) {
    if (e.target.classList.contains('resize-handle')) return;
    
    isDragging = true;
    currentBubble = e.currentTarget;
    currentBubble.classList.add('dragging');
    
    const rect = currentBubble.getBoundingClientRect();
    const containerRect = currentBubble.parentElement.getBoundingClientRect();
    
    dragOffset.x = e.clientX - rect.left;
    dragOffset.y = e.clientY - rect.top;
    
    e.preventDefault();
}

// Начало изменения размера
function startResize(e) {
    isResizing = true;
    currentBubble = e.currentTarget.closest('.speech-bubble');
    
    const rect = currentBubble.getBoundingClientRect();
    resizeStart.x = e.clientX;
    resizeStart.y = e.clientY;
    resizeStart.width = rect.width;
    resizeStart.height = rect.height;
    
    e.preventDefault();
    e.stopPropagation();
}

// Обработка движения мыши
function handleMouseMove(e) {
    if (isDragging && currentBubble) {
        const containerRect = currentBubble.parentElement.getBoundingClientRect();
        const newX = e.clientX - containerRect.left - dragOffset.x;
        const newY = e.clientY - containerRect.top - dragOffset.y;
        
        // Ограничиваем перемещение в пределах контейнера
        const maxX = containerRect.width - currentBubble.offsetWidth;
        const maxY = containerRect.height - currentBubble.offsetHeight;
        
        if (currentBubble) {
            currentBubble.style.left = Math.max(0, Math.min(newX, maxX)) + 'px';
            currentBubble.style.top = Math.max(0, Math.min(newY, maxY)) + 'px';
        }
    }
    
    if (isResizing && currentBubble) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        
        const newWidth = Math.max(100, resizeStart.width + deltaX);
        const newHeight = Math.max(50, resizeStart.height + deltaY);
        
        if (currentBubble) {
            currentBubble.style.width = newWidth + 'px';
            currentBubble.style.height = newHeight + 'px';
        }
    }
}

// Обработка отпускания мыши
function handleMouseUp(e) {
    if (isDragging && currentBubble) {
        currentBubble.classList.remove('dragging');
        saveBubblePosition(currentBubble);
    }
    
    isDragging = false;
    isResizing = false;
    currentBubble = null;
}

// Переключение направления хвостика
function toggleTailDirection(e) {
    const bubble = e.currentTarget;
    const tail = bubble.querySelector('.bubble-tail');
    
    if (tail.classList.contains('tail-left')) {
        tail.classList.remove('tail-left');
        tail.classList.add('tail-right');
    } else {
        tail.classList.remove('tail-right');
        tail.classList.add('tail-left');
    }
    
    saveBubblePosition(bubble);
}

// Сенсорное управление облачками
function handleTouchStart(e) {
    // Проверяем, не нажали ли на resize handle
    if (e.target.classList.contains('resize-handle')) {
        return; // Обрабатывается в handleTouchResize
    }
    
    e.preventDefault();
    const touch = e.touches[0];
    const rect = e.target.getBoundingClientRect();
    
    touchStartTime = Date.now();
    touchStartPos = { x: touch.clientX, y: touch.clientY };
    isTouchDragging = false;
    
    currentBubble = e.target.closest('.speech-bubble');
    if (currentBubble) {
        dragOffset.x = touch.clientX - rect.left;
        dragOffset.y = touch.clientY - rect.top;
    }
}

function handleTouchMove(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - touchStartPos.x);
    const deltaY = Math.abs(touch.clientY - touchStartPos.y);
    
    if (deltaX > 5 || deltaY > 5) {
        isTouchDragging = true;
        
        if (currentBubble && isTouchDragging) {
            const container = currentBubble.closest('.comic-image-container');
            if (container) {
                const containerRect = container.getBoundingClientRect();
                const newX = touch.clientX - containerRect.left - dragOffset.x;
                const newY = touch.clientY - containerRect.top - dragOffset.y;
                
                // Ограничиваем перемещение в пределах контейнера
                const maxX = containerRect.width - currentBubble.offsetWidth;
                const maxY = containerRect.height - currentBubble.offsetHeight;
                
                currentBubble.style.left = Math.max(0, Math.min(newX, maxX)) + 'px';
                currentBubble.style.top = Math.max(0, Math.min(newY, maxY)) + 'px';
            }
        }
    }
}

function handleTouchEnd(e) {
    e.preventDefault();
    const touchDuration = Date.now() - touchStartTime;
    
    if (!isTouchDragging && !isResizing && touchDuration < 300) {
        // Быстрый тап - не перетаскивание и не изменение размера
        if (currentBubble) {
            currentBubble.style.transform = 'scale(1.05)';
            const bubble = currentBubble; // Сохраняем ссылку
            setTimeout(() => {
                if (bubble) {
                    bubble.style.transform = 'scale(1)';
                }
            }, 150);
        }
    }
    
    isTouchDragging = false;
    currentBubble = null;
}

function handleDoubleTap(e) {
    // Проверяем, не было ли перетаскивания или изменения размера
    if (isTouchDragging || isResizing) {
        return;
    }
    
    // Проверяем, что тап не по resize handle
    if (e.target.classList.contains('resize-handle')) {
        return;
    }
    
    e.preventDefault();
    const currentTime = Date.now();
    
    if (currentTime - lastTapTime < 300) {
        // Двойной тап - смена направления хвостика
        const bubble = e.target.closest('.speech-bubble');
        if (bubble) {
            // Создаем событие для toggleTailDirection
            const event = {
                currentTarget: bubble,
                preventDefault: () => {}
            };
            toggleTailDirection(event);
            
            // Визуальная обратная связь
            bubble.style.transform = 'scale(1.1)';
            setTimeout(() => {
                bubble.style.transform = 'scale(1)';
            }, 200);
        }
    }
    
    lastTapTime = currentTime;
}

// Сенсорное изменение размера облачка
function handleTouchResize(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const handle = e.target;
    const bubble = handle.closest('.speech-bubble');
    const touch = e.touches[0];
    
    if (bubble) {
        isResizing = true;
        currentBubble = bubble;
        
        const rect = bubble.getBoundingClientRect();
        resizeStart = {
            x: touch.clientX,
            y: touch.clientY,
            width: rect.width,
            height: rect.height
        };
        
        // Добавляем обработчики для изменения размера
        document.addEventListener('touchmove', handleTouchResizeMove, { passive: false });
        document.addEventListener('touchend', handleTouchResizeEnd, { passive: false });
    }
}

function handleTouchResizeMove(e) {
    e.preventDefault();
    
    if (isResizing && currentBubble) {
        const touch = e.touches[0];
        const deltaX = touch.clientX - resizeStart.x;
        const deltaY = touch.clientY - resizeStart.y;
        
        const newWidth = Math.max(60, resizeStart.width + deltaX);
        const newHeight = Math.max(30, resizeStart.height + deltaY);
        
        if (currentBubble) {
            currentBubble.style.width = newWidth + 'px';
            currentBubble.style.height = newHeight + 'px';
        }
    }
}

function handleTouchResizeEnd(e) {
    e.preventDefault();
    
    if (isResizing && currentBubble) {
        saveBubblePosition(currentBubble);
    }
    
    isResizing = false;
    currentBubble = null;
    
    // Убираем обработчики
    document.removeEventListener('touchmove', handleTouchResizeMove);
    document.removeEventListener('touchend', handleTouchResizeEnd);
}

// Сохранение позиции облачка
function saveBubblePosition(bubble) {
    const position = {
        left: bubble.style.left,
        top: bubble.style.top,
        width: bubble.style.width,
        height: bubble.style.height,
        tailDirection: bubble.querySelector('.bubble-tail').classList.contains('tail-left') ? 'left' : 'right'
    };
    
    localStorage.setItem(`bubble-${bubble.id}`, JSON.stringify(position));
}

// Привязка размера облачка к тексту
function bindBubbleToText(bubble, text) {
    const textElement = bubble.querySelector('.bubble-text');
    if (!textElement) return;
    
    // Сбрасываем размеры для корректного измерения
    bubble.style.width = 'auto';
    bubble.style.height = 'auto';
    
    // Измеряем текст
    const tempDiv = document.createElement('div');
    tempDiv.style.cssText = `
        position: absolute;
        visibility: hidden;
        white-space: nowrap;
        font-family: Arial, sans-serif;
        font-size: ${textElement.style.fontSize || '12px'};
        padding: ${bubble.style.padding || '5px'};
    `;
    tempDiv.textContent = text;
    document.body.appendChild(tempDiv);
    
    const textWidth = tempDiv.offsetWidth;
    const textHeight = tempDiv.offsetHeight;
    document.body.removeChild(tempDiv);
    
    // Устанавливаем размеры с небольшим запасом
    const padding = 10;
    const newWidth = Math.max(60, textWidth + padding);
    const newHeight = Math.max(30, textHeight + padding);
    
    bubble.style.width = `${newWidth}px`;
    bubble.style.height = `${newHeight}px`;
    bubble.style.minWidth = `${newWidth}px`;
    bubble.style.minHeight = `${newHeight}px`;
    
    // Сохраняем позицию
    saveBubblePosition(bubble);
}

// Загрузка позиции облачка
function loadBubblePosition(bubble) {
    const saved = localStorage.getItem(`bubble-${bubble.id}`);
    if (saved) {
        const position = JSON.parse(saved);
        bubble.style.left = position.left;
        bubble.style.top = position.top;
        bubble.style.width = position.width;
        bubble.style.height = position.height;
        
        const tail = bubble.querySelector('.bubble-tail');
        if (position.tailDirection === 'left') {
            tail.classList.remove('tail-right');
            tail.classList.add('tail-left');
        } else {
            tail.classList.remove('tail-left');
            tail.classList.add('tail-right');
        }
    }
}

// Применение текста в облачко
function applyText(bubbleId) {
    const inputId = `input-${bubbleId}`;
    const textId = `text-${bubbleId}`;
    
    const input = document.getElementById(inputId);
    const bubble = document.getElementById(bubbleId);
    const textElement = document.getElementById(textId);
    
    if (!input || !bubble || !textElement) {
        console.error(`Элементы не найдены для облачка ${bubbleId}`);
        console.log('Ищем:', inputId, bubbleId, textId);
        return;
    }
    
    const text = input.value.trim();
    
    if (text === '') {
        alert('Пожалуйста, введите текст!');
        return;
    }
    
    // Обновляем текст в облачке
    textElement.textContent = text;
    
    // Показываем облачко (убираем скрытие)
    bubble.style.display = 'block';
    bubble.style.visibility = 'visible';
    bubble.style.opacity = '1';
    
    // Принудительно показываем хвостик
    const tail = bubble.querySelector('.bubble-tail');
    if (tail) {
        tail.style.display = 'flex';
        tail.style.visibility = 'visible';
        tail.style.opacity = '1';
        tail.style.position = 'absolute';
        tail.style.zIndex = '20';
        
        // Принудительно показываем круги хвостика
        const circles = tail.querySelectorAll('.tail-circle');
        circles.forEach((circle, index) => {
            circle.style.display = 'block';
            circle.style.visibility = 'visible';
            circle.style.opacity = '1';
            circle.style.background = 'white';
            circle.style.border = '2px solid #000';
            circle.style.borderRadius = '50%';
            circle.style.position = 'relative';
            
            // Разные размеры для разных кругов
            if (circle.classList.contains('circle-1')) {
                circle.style.width = '8px';
                circle.style.height = '8px';
            } else if (circle.classList.contains('circle-2')) {
                circle.style.width = '6px';
                circle.style.height = '6px';
            } else if (circle.classList.contains('circle-3')) {
                circle.style.width = '4px';
                circle.style.height = '4px';
            }
        });
    }
    
    // Автоматически подстраиваем размер облачка под текст
    adjustBubbleSize(bubble, text);
    
    // НЕ очищаем поле ввода - текст остается
    // input.value = '';
    
    // Сохраняем прогресс
    saveProgress();
    
    // Показываем анимацию успеха
    showSuccessAnimation(bubble);
    
    console.log('Текст применен:', text);
}

// Автоматическая подстройка размера облачка
function adjustBubbleSize(bubble, text) {
    // Сбрасываем размеры для корректного измерения
    bubble.style.width = 'auto';
    bubble.style.height = 'auto';
    
    // Рассчитываем размеры на основе длины текста
    const textLength = text.length;
    
    let minWidth, minHeight;
    
        // Компактные размеры для всех устройств
        if (textLength <= 5) {
            minWidth = 50;
            minHeight = 25;
        } else if (textLength <= 10) {
            minWidth = 60;
            minHeight = 30;
        } else if (textLength <= 15) {
            minWidth = 70;
            minHeight = 35;
        } else if (textLength <= 20) {
            minWidth = 80;
            minHeight = 40;
        } else if (textLength <= 30) {
            minWidth = 100;
            minHeight = 45;
        } else if (textLength <= 40) {
            minWidth = 120;
            minHeight = 50;
        } else {
            minWidth = Math.min(150, textLength * 3);
            minHeight = Math.max(35, Math.ceil(textLength / 15) * 15);
        }
    
    // Применяем размеры
    bubble.style.minWidth = `${minWidth}px`;
    bubble.style.minHeight = `${minHeight}px`;
    bubble.style.width = `${minWidth}px`;
    bubble.style.height = `${minHeight}px`;
    
    
    // Центрируем текст
    bubble.style.display = 'flex';
    bubble.style.alignItems = 'center';
    bubble.style.justifyContent = 'center';
    
    // Настраиваем отображение текста
    const textElement = bubble.querySelector('.bubble-text');
    if (textElement) {
        textElement.style.wordBreak = 'normal';
        textElement.style.overflowWrap = 'break-word';
        textElement.style.hyphens = 'none';
        textElement.style.whiteSpace = 'normal';
        textElement.style.overflow = 'hidden';
        textElement.style.textAlign = 'center';
        textElement.style.display = 'block';
        textElement.style.width = '100%';
        textElement.style.boxSizing = 'border-box';
        textElement.style.wordWrap = 'break-word';
    }
    
    // Принудительно обновляем размеры после изменения текста
    setTimeout(() => {
        const bubbleRect = bubble.getBoundingClientRect();
        const textRect = textElement.getBoundingClientRect();
        
        // Если текст не помещается, увеличиваем облачко
        if (textRect.width > bubbleRect.width - 20) {
            bubble.style.width = (textRect.width + 20) + 'px';
        }
        if (textRect.height > bubbleRect.height - 20) {
            bubble.style.height = (textRect.height + 20) + 'px';
        }
        
        // Сохраняем позицию после изменения размера
        saveBubblePosition(bubble);
    }, 10);
}

// Анимация успешного применения
function showSuccessAnimation(bubble) {
    bubble.style.transform = 'scale(1.1)';
    bubble.style.transition = 'transform 0.3s ease';
    
    setTimeout(() => {
        bubble.style.transform = 'scale(1)';
    }, 300);
}

// Нормализация облачков для PDF (перевод из мобильного в десктопный формат)
function normalizeBubblesForPDF() {
    return; // Всегда используем десктопные стили
    
    const bubbles = document.querySelectorAll('.speech-bubble');
    const originalStyles = [];
    
    bubbles.forEach((bubble, index) => {
        // Сохраняем оригинальные стили
        originalStyles[index] = {
            minWidth: bubble.style.minWidth,
            minHeight: bubble.style.minHeight,
            width: bubble.style.width,
            height: bubble.style.height,
            fontSize: bubble.style.fontSize,
            padding: bubble.style.padding
        };
        
        // Применяем десктопные размеры
        const textElement = bubble.querySelector('.bubble-text');
        const text = textElement ? textElement.textContent : '';
        const textLength = text.length;
        
        // Десктопные размеры
        let minWidth, minHeight;
        if (textLength <= 10) {
            minWidth = 80;
            minHeight = 40;
        } else if (textLength <= 20) {
            minWidth = 120;
            minHeight = 50;
        } else if (textLength <= 30) {
            minWidth = 150;
            minHeight = 60;
        } else if (textLength <= 40) {
            minWidth = 180;
            minHeight = 70;
        } else {
            minWidth = Math.min(250, textLength * 6);
            minHeight = Math.max(60, Math.ceil(textLength / 20) * 20);
        }
        
        // Применяем нормализованные размеры
        bubble.style.minWidth = `${minWidth}px`;
        bubble.style.minHeight = `${minHeight}px`;
        bubble.style.width = `${minWidth}px`;
        bubble.style.height = `${minHeight}px`;
        bubble.style.fontSize = '12px';
        bubble.style.padding = '5px';
        bubble.style.maxWidth = 'none';
        bubble.style.transform = 'none';
        
        // Нормализуем хвостик
        const tail = bubble.querySelector('.bubble-tail');
        if (tail) {
            tail.style.transform = 'scale(1)';
        }
        
        // Нормализуем текст
        if (textElement) {
            textElement.style.fontSize = '12px';
            textElement.style.lineHeight = '1.2';
            textElement.style.padding = '5px';
            textElement.style.wordBreak = 'normal';
            textElement.style.hyphens = 'none';
            textElement.style.wordWrap = 'break-word';
            textElement.style.whiteSpace = 'normal';
            textElement.style.overflow = 'hidden';
            textElement.style.maxWidth = '100%';
        }
    });
    
    return originalStyles;
}

// Восстановление оригинальных стилей после PDF
function restoreOriginalBubbleStyles(originalStyles) {
    const bubbles = document.querySelectorAll('.speech-bubble');
    
    bubbles.forEach((bubble, index) => {
        if (originalStyles[index]) {
            const styles = originalStyles[index];
            bubble.style.minWidth = styles.minWidth;
            bubble.style.minHeight = styles.minHeight;
            bubble.style.width = styles.width;
            bubble.style.height = styles.height;
            bubble.style.fontSize = styles.fontSize;
            bubble.style.padding = styles.padding;
        }
    });
}

// Генерация статичных изображений для каждой панели
async function generateStaticImages() {
    const panels = document.querySelectorAll('.comic-panel');
    const staticImages = [];
    
    for (let i = 0; i < panels.length; i++) {
        const panel = panels[i];
        const imageContainer = panel.querySelector('.comic-image-container');
        const bubbles = panel.querySelectorAll('.speech-bubble');
        
        try {
            // Генерация изображения для всех устройств
            const canvas = await html2canvas(imageContainer, {
                backgroundColor: null,
                scale: 2, // Высокое качество
                useCORS: true,
                allowTaint: true,
                logging: false
            });
            
            // Конвертируем в blob
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 1.0));
            const imageUrl = URL.createObjectURL(blob);
            staticImages.push(imageUrl);
            
            console.log(`Сгенерировано статичное изображение для панели ${i + 1} (облачков: ${bubbles.length})`);
        } catch (error) {
            console.error(`Ошибка генерации изображения для панели ${i + 1}:`, error);
            staticImages.push(null);
        }
    }
    
    return staticImages;
}

// Генерация PDF с статичными изображениями
async function generatePDF() {
    // Убираем проверку на наличие облачков - генерируем PDF для всех панелей
    
    // Показываем индикатор загрузки
    const loadingDiv = document.createElement('div');
    loadingDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 20px;
        border-radius: 10px;
        z-index: 10000;
        font-size: 18px;
    `;
    loadingDiv.textContent = 'СОЗДАЕМ ВАШ КОМИКС, ОДНУ СЕКУНДУ...';
    document.body.appendChild(loadingDiv);
    
    try {
        let originalStyles = null;
        
        // Нормализуем облачки для всех устройств
        originalStyles = normalizeBubblesForPDF();
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Генерируем статичные изображения
        const staticImages = await generateStaticImages();
        
        // Заменяем панели на статичные изображения
        const panels = document.querySelectorAll('.comic-panel');
        const originalImages = [];
        
        panels.forEach((panel, index) => {
            if (staticImages[index]) {
                const imageContainer = panel.querySelector('.comic-image-container');
                const originalImg = imageContainer.querySelector('.comic-image');
                const bubblesContainer = imageContainer.querySelector('.bubbles-container');
                
                // Сохраняем оригинальное изображение
                originalImages[index] = {
                    src: originalImg.src,
                    container: imageContainer
                };
                
                // Заменяем на статичное изображение
                originalImg.src = staticImages[index];
                originalImg.style.width = '100%';
                originalImg.style.height = '100%';
                originalImg.style.objectFit = 'cover';
                
                // Скрываем облачки (они уже встроены в изображение)
                if (bubblesContainer) {
                    bubblesContainer.style.display = 'none';
                }
            }
        });
        
        // Скрываем элементы управления
        const elementsToHide = document.querySelectorAll('.text-input-section, .controls, .header, .footer, .instructions');
        elementsToHide.forEach(el => {
            el.style.display = 'none';
        });
        
        // Скрываем заголовок страницы
        document.title = '';
        
        // Настраиваем стили для печати
        document.body.style.background = 'white';
        document.body.style.margin = '0';
        document.body.style.padding = '0';
        
        // Генерируем PDF файл
        setTimeout(async () => {
            try {
                // Создаем PDF документ
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();
                
                // Размеры для 6 панелей на страницу (2x3) с отступами по бокам
                const gap = 1; // 1px отступ между панелями
                const sideMargin = 2; // 2px отступ по бокам
                const panelWidth = (pageWidth - gap - sideMargin * 2) / 2;
                const panelHeight = (pageHeight - gap * 2 - sideMargin * 2) / 3;
                
                // Добавляем каждую панель в PDF (по 6 панелей на страницу)
                for (let i = 0; i < panels.length; i++) {
                    const panel = panels[i];
                    const imageContainer = panel.querySelector('.comic-image-container');
                    const originalImg = imageContainer.querySelector('.comic-image');
                    
                    if (imageContainer) {
                        let imageToUse;
                        
                        if (staticImages[i]) {
                            // Используем статичное изображение с облачками
                            imageToUse = staticImages[i];
                        } else {
                            // Используем оригинальное изображение без облачков
                            imageToUse = originalImg.src;
                        }
                        
                        // Получаем изображение
                        const img = new Image();
                        img.crossOrigin = 'anonymous';
                        
                        await new Promise((resolve) => {
                            img.onload = resolve;
                            img.src = imageToUse;
                        });
                        
                        // Добавляем новую страницу каждые 6 панелей
                        if (i > 0 && i % 6 === 0) {
                            pdf.addPage();
                        }
                        
                        // Позиция панели на странице с учетом отступов
                        const pageIndex = Math.floor(i / 6); // Номер страницы
                        const panelOnPage = i % 6; // Номер панели на странице (0-5)
                        const col = panelOnPage % 2;
                        const row = Math.floor(panelOnPage / 2);
                        const x = col * (panelWidth + gap) + gap + sideMargin;
                        const y = row * (panelHeight + gap) + gap + sideMargin;
                        
                        // Проверяем, что панель не выходит за границы
                        const maxX = pageWidth - panelWidth;
                        const maxY = pageHeight - panelHeight;
                        const finalX = Math.min(x, maxX);
                        const finalY = Math.min(y, maxY);
                        const finalWidth = Math.min(panelWidth, pageWidth - finalX);
                        const finalHeight = Math.min(panelHeight, pageHeight - finalY);
                        
                        // Добавляем изображение в PDF
                        pdf.addImage(img, 'PNG', finalX, finalY, finalWidth, finalHeight);
                        
                        console.log(`Добавлена панель ${i + 1} на страницу ${pageIndex + 1} в PDF`);
                    }
                }
                
                // Скачиваем PDF с поддержкой мобильных устройств
                const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
                
                if (isMobile) {
                    try {
                        // Для мобильных устройств используем blob URL
                        const pdfBlob = pdf.output('blob');
                        const url = URL.createObjectURL(pdfBlob);
                        
                        // Создаем временную ссылку для скачивания
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = 'комикс.pdf';
                        link.style.display = 'none';
                        document.body.appendChild(link);
                        
                        // Принудительно кликаем по ссылке
                        link.click();
                        
                        // Показываем уведомление для мобильных
                        const notification = document.createElement('div');
                        notification.style.cssText = `
                            position: fixed;
                            top: 20px;
                            left: 50%;
                            transform: translateX(-50%);
                            background: #27ae60;
                            color: white;
                            padding: 15px 25px;
                            border-radius: 8px;
                            z-index: 10001;
                            font-size: 16px;
                            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                        `;
                        notification.textContent = 'PDF готов! Проверьте загрузки или файлы';
                        document.body.appendChild(notification);
                        
                        setTimeout(() => {
                            document.body.removeChild(notification);
                        }, 3000);
                        
                        // Очищаем
                        setTimeout(() => {
                            document.body.removeChild(link);
                            URL.revokeObjectURL(url);
                        }, 1000);
                    } catch (error) {
                        console.log('Blob не поддерживается, используем data URL');
                        // Fallback: используем data URL
                        const pdfDataUrl = pdf.output('dataurlstring');
                        const link = document.createElement('a');
                        link.href = pdfDataUrl;
                        link.download = 'комикс.pdf';
                        link.style.display = 'none';
                        document.body.appendChild(link);
                        link.click();
                        
                        // Показываем уведомление
                        const notification = document.createElement('div');
                        notification.style.cssText = `
                            position: fixed;
                            top: 20px;
                            left: 50%;
                            transform: translateX(-50%);
                            background: #27ae60;
                            color: white;
                            padding: 15px 25px;
                            border-radius: 8px;
                            z-index: 10001;
                            font-size: 16px;
                            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                        `;
                        notification.textContent = 'PDF готов! Проверьте загрузки или файлы';
                        document.body.appendChild(notification);
                        
                        setTimeout(() => {
                            document.body.removeChild(notification);
                        }, 3000);
                        
                        setTimeout(() => {
                            document.body.removeChild(link);
                        }, 1000);
                    }
                } else {
                    // Для десктопа используем стандартный способ
                    pdf.save('комикс.pdf');
                }
                
                // Восстанавливаем оригинальные изображения
                panels.forEach((panel, index) => {
                    if (originalImages[index]) {
                        const imageContainer = originalImages[index].container;
                        const originalImg = imageContainer.querySelector('.comic-image');
                        const bubblesContainer = imageContainer.querySelector('.bubbles-container');
                        
                        originalImg.src = originalImages[index].src;
                        
                        if (bubblesContainer) {
                            bubblesContainer.style.display = 'block';
                        }
                    }
                });
                
                elementsToHide.forEach(el => {
                    el.style.display = '';
                });
                document.body.style.background = '';
                document.body.style.margin = '';
                document.body.style.padding = '';
                
                // Восстанавливаем оригинальные стили облачков (если мобильный)
                if (originalStyles) {
                    restoreOriginalBubbleStyles(originalStyles);
                }
                
                // Восстанавливаем заголовок
                document.title = 'Конструктор комиксов - ЦЕНТР КИНО';
                
                // Удаляем индикатор загрузки
                document.body.removeChild(loadingDiv);
                
                // Освобождаем память
                staticImages.forEach(url => {
                    if (url) URL.revokeObjectURL(url);
                });
                
            } catch (error) {
                console.error('Ошибка генерации PDF:', error);
                alert('Ошибка при создании PDF файла');
                document.body.removeChild(loadingDiv);
            }
        }, 500);
        
    } catch (error) {
        console.error('Ошибка генерации PDF:', error);
        alert('Ошибка при генерации PDF. Попробуйте еще раз.');
        document.body.removeChild(loadingDiv);
    }
}

// Очистка всех полей
function clearAll() {
    if (confirm('Вы уверены, что хотите очистить все поля?')) {
        // Очищаем все поля ввода
        const inputs = document.querySelectorAll('input[type="text"]');
        inputs.forEach(input => {
            input.value = '';
        });
        
        // Сбрасываем все облачки
        const bubbles = document.querySelectorAll('.speech-bubble');
        bubbles.forEach(bubble => {
            const textElement = bubble.querySelector('.bubble-text');
            if (textElement) {
                if (bubble.id.includes('3a')) {
                    textElement.textContent = 'Текст 1';
                } else if (bubble.id.includes('3b')) {
                    textElement.textContent = 'Текст 2';
                } else {
                    textElement.textContent = 'Введите текст здесь';
                }
            }
            
            // Сбрасываем размеры
            bubble.style.width = 'auto';
            bubble.style.height = 'auto';
            bubble.style.minWidth = '100px';
            bubble.style.minHeight = '50px';
        });
        
        // Очищаем сохраненные данные
        localStorage.removeItem('comicProgress');
        
        alert('Все поля очищены!');
    }
}

// Сохранение прогресса
function saveProgress() {
    const progress = {
        bubbles: {},
        timestamp: new Date().toISOString()
    };
    
    // Собираем данные всех облачков
    const bubbles = document.querySelectorAll('.speech-bubble');
    bubbles.forEach(bubble => {
        const textElement = bubble.querySelector('.bubble-text');
        if (textElement) {
            progress.bubbles[bubble.id] = {
                text: textElement.textContent,
                width: bubble.style.width,
                height: bubble.style.height,
                minWidth: bubble.style.minWidth,
                minHeight: bubble.style.minHeight
            };
        }
    });
    
    localStorage.setItem('comicProgress', JSON.stringify(progress));
    console.log('Прогресс сохранен');
}

// Загрузка сохраненного прогресса
function loadProgress() {
    const saved = localStorage.getItem('comicProgress');
    if (!saved) {
        alert('Нет сохраненного прогресса!');
        return;
    }
    
    try {
        const progress = JSON.parse(saved);
        
        // Восстанавливаем все облачки
        Object.keys(progress.bubbles).forEach(bubbleId => {
            const bubble = document.getElementById(bubbleId);
            const bubbleData = progress.bubbles[bubbleId];
            
            if (bubble && bubbleData) {
                const textElement = bubble.querySelector('.bubble-text');
                if (textElement) {
                    textElement.textContent = bubbleData.text;
                    
                    // Восстанавливаем размеры
                    if (bubbleData.width) bubble.style.width = bubbleData.width;
                    if (bubbleData.height) bubble.style.height = bubbleData.height;
                    if (bubbleData.minWidth) bubble.style.minWidth = bubbleData.minWidth;
                    if (bubbleData.minHeight) bubble.style.minHeight = bubbleData.minHeight;
                }
            }
        });
        
        alert('Прогресс загружен!');
    } catch (error) {
        console.error('Ошибка загрузки прогресса:', error);
        alert('Ошибка загрузки сохраненного прогресса!');
    }
}

// Добавление нового облачка
function addBubble(panelId) {
    if (!bubbleCounters[panelId]) {
        // Считаем существующие облачки
        const container = document.getElementById(`bubbles-container-${panelId}`);
        bubbleCounters[panelId] = container ? container.children.length : 0;
    }
    
    bubbleCounters[panelId]++;
    const bubbleId = `bubble-${panelId}-${bubbleCounters[panelId]}`;
    
    // Получаем контейнер для облачков
    const container = document.getElementById(`bubbles-container-${panelId}`);
    if (!container) {
        console.error(`Контейнер bubbles-container-${panelId} не найден`);
        return;
    }
    
    // Создаем новое облачко
    const bubble = createBubbleElement(bubbleId, panelId);
    container.appendChild(bubble);
    
    // Создаем поле ввода для нового облачка
    addTextInput(panelId, bubbleId, bubbleCounters[panelId]);
    
    // Инициализируем интерактивность для нового облачка
    initBubbleInteractivity(bubble);
    
    // Позиционируем облачко
    positionNewBubble(bubble, panelId);
    
    // Показываем облачко
    bubble.style.display = 'block';
    bubble.style.visibility = 'visible';
    bubble.style.opacity = '1';
    
    // Принудительно показываем хвостик
    const tail = bubble.querySelector('.bubble-tail');
    if (tail) {
        tail.style.display = 'flex';
        tail.style.visibility = 'visible';
        tail.style.opacity = '1';
        tail.style.position = 'absolute';
        tail.style.zIndex = '20';
        
        // Принудительно показываем круги хвостика
        const circles = tail.querySelectorAll('.tail-circle');
        circles.forEach((circle, index) => {
            circle.style.display = 'block';
            circle.style.visibility = 'visible';
            circle.style.opacity = '1';
            circle.style.background = 'white';
            circle.style.border = '2px solid #000';
            circle.style.borderRadius = '50%';
            circle.style.position = 'relative';
            
            // Разные размеры для разных кругов
            if (circle.classList.contains('circle-1')) {
                circle.style.width = '8px';
                circle.style.height = '8px';
            } else if (circle.classList.contains('circle-2')) {
                circle.style.width = '6px';
                circle.style.height = '6px';
            } else if (circle.classList.contains('circle-3')) {
                circle.style.width = '4px';
                circle.style.height = '4px';
            }
        });
    }
    
    console.log(`Добавлено облачко ${bubbleId} для панели ${panelId}`);
}

// Удаление конкретного облачка
function removeBubble(panelId, bubbleId) {
    const container = document.getElementById(`bubbles-container-${panelId}`);
    const bubble = document.getElementById(bubbleId);
    
    if (bubble && container) {
        container.removeChild(bubble);
        removeTextInput(panelId, bubbleId);
        console.log(`Удалено облачко ${bubbleId} для панели ${panelId}`);
    }
}

// Добавление кнопки "+" в конец секции ввода
function addAddButton(panelId) {
    const inputsContainer = document.getElementById(`text-inputs-${panelId}`);
    
    // Удаляем старую кнопку "+" если есть
    const oldButton = inputsContainer.querySelector('.add-bubble-btn');
    if (oldButton) {
        oldButton.remove();
    }
    
    // Добавляем новую кнопку "+"
    const addButton = document.createElement('div');
    addButton.className = 'add-bubble-btn';
    addButton.innerHTML = `
        <button class="bubble-btn add-bubble" onclick="addBubble(${panelId})" title="Добавить облачко">ДОБАВИТЬ ОБЛАЧКО</button>
    `;
    
    inputsContainer.appendChild(addButton);
}

// Создание элемента облачка
function createBubbleElement(bubbleId, panelId) {
    const bubble = document.createElement('div');
    bubble.className = 'speech-bubble draggable-bubble';
    bubble.id = bubbleId;
    bubble.setAttribute('data-bubble', bubbleId);
    
    bubble.innerHTML = `
        <div class="bubble-content">
            <span class="bubble-text" id="text-${bubbleId}">Введите текст здесь</span>
        </div>
        <div class="bubble-tail tail-left">
            <div class="tail-circle circle-1"></div>
            <div class="tail-circle circle-2"></div>
            <div class="tail-circle circle-3"></div>
        </div>
        <div class="resize-handles">
            <div class="resize-handle nw"></div>
            <div class="resize-handle ne"></div>
            <div class="resize-handle sw"></div>
            <div class="resize-handle se"></div>
            <div class="resize-handle n"></div>
            <div class="resize-handle s"></div>
            <div class="resize-handle w"></div>
            <div class="resize-handle e"></div>
        </div>
    `;
    
    return bubble;
}

// Добавление поля ввода для облачка
function addTextInput(panelId, bubbleId, bubbleNumber) {
    const inputsContainer = document.getElementById(`text-inputs-${panelId}`);
    
    const inputGroup = document.createElement('div');
    inputGroup.className = 'input-group';
    inputGroup.innerHTML = `
        <label for="input-${bubbleId}">Текст для облачка ${bubbleNumber}:</label>
        <div class="input-container">
            <input type="text" id="input-${bubbleId}" placeholder="Введите ваш текст...">
            <button class="apply-btn" onclick="applyText('${bubbleId}')">✓</button>
            <button class="remove-btn" onclick="removeBubble('${panelId}', '${bubbleId}')" title="Удалить это облачко">-</button>
        </div>
    `;
    
    inputsContainer.appendChild(inputGroup);
    
    // Добавляем кнопку "+" в конец секции ввода
    addAddButton(panelId);
    
    // Добавляем обработчики для нового поля
    const input = inputGroup.querySelector('input');
    input.addEventListener('input', function() {
        clearTimeout(input.saveTimeout);
        input.saveTimeout = setTimeout(saveProgress, 2000);
    });
    
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            applyText(bubbleId);
        }
    });
}

// Удаление поля ввода
function removeTextInput(panelId, bubbleId) {
    const input = document.getElementById(`input-${bubbleId}`);
    if (input) {
        const inputGroup = input.closest('.input-group');
        if (inputGroup) {
            inputGroup.remove();
        }
    }
}

// Позиционирование нового облачка
function positionNewBubble(bubble, panelId) {
    const container = bubble.parentElement;
    const containerRect = container.getBoundingClientRect();
    
    // Случайная позиция в пределах контейнера
    const maxX = containerRect.width - 100;
    const maxY = containerRect.height - 60;
    
    const x = Math.random() * maxX;
    const y = Math.random() * maxY;
    
    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;
}

// Инициализация интерактивности для облачка
function initBubbleInteractivity(bubble) {
    // Перетаскивание (мышь)
    bubble.addEventListener('mousedown', startDrag);
    
    // Сенсорное управление
    bubble.addEventListener('touchstart', handleTouchStart, { passive: false });
    bubble.addEventListener('touchmove', handleTouchMove, { passive: false });
    bubble.addEventListener('touchend', handleTouchEnd, { passive: false });
    
    // Изменение размера
    const resizeHandles = bubble.querySelectorAll('.resize-handle');
    resizeHandles.forEach(handle => {
        handle.addEventListener('mousedown', startResize);
        handle.addEventListener('touchstart', handleTouchResize, { passive: false });
    });
    
    // Двойной клик/тап для смены направления хвостика
    bubble.addEventListener('dblclick', toggleTailDirection);
    bubble.addEventListener('touchend', handleDoubleTap, { passive: false });
}

// Принудительное отображение хвостиков
function forceShowTails() {
    const tails = document.querySelectorAll('.bubble-tail');
    tails.forEach(tail => {
        tail.style.display = 'flex';
        tail.style.visibility = 'visible';
        tail.style.opacity = '1';
    });
}

// Автоматическое сохранение при изменении полей
document.addEventListener('DOMContentLoaded', function() {
    // Инициализируем интерактивные облачки
    initInteractiveBubbles();
    
    // Принудительно показываем хвостики
    forceShowTails();
    
    // Инициализируем все панели
    for (let i = 1; i <= 18; i++) {
        // Добавляем кнопку "+" для каждой панели
        addAddButton(i);
        
        // Инициализируем первое облачко для первой панели
        if (i === 1) {
            const firstBubble = document.getElementById('bubble-1-1');
            if (firstBubble) {
                initBubbleInteractivity(firstBubble);
                positionNewBubble(firstBubble, 1);
            }
        }
    }
    
    // Добавляем CSS для принудительного сохранения цветов
    const style = document.createElement('style');
    style.textContent = `
        @media print {
            * {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                color-adjust: exact !important;
            }
            img {
                -webkit-filter: none !important;
                filter: none !important;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Загружаем сохраненные позиции облачков
    const bubbles = document.querySelectorAll('.draggable-bubble');
    bubbles.forEach(bubble => {
        loadBubblePosition(bubble);
    });
    
    // Загружаем сохраненный прогресс при загрузке страницы
    loadProgress();
    
    // Принудительно показываем хвостики при изменении размера окна
    window.addEventListener('resize', () => {
        setTimeout(() => {
            forceShowTails();
        }, 50);
    });
    
    // Дополнительный вызов принудительного отображения хвостиков каждые 2 секунды
    setInterval(() => {
        forceShowTails();
    }, 2000);
    
    // Добавляем обработчики для автоматического сохранения
    const inputs = document.querySelectorAll('input[type="text"]');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            // Автосохранение каждые 2 секунды
            clearTimeout(input.saveTimeout);
            input.saveTimeout = setTimeout(saveProgress, 2000);
        });
    });
    
    // Добавляем обработчики клавиш для быстрого применения
    inputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const bubbleId = input.id.replace('input-', '');
                applyText(bubbleId);
            }
        });
    });
});

// Дополнительные утилиты
function exportAsImage() {
    // Функция для экспорта как изображение (если понадобится)
    alert('Функция экспорта в изображение будет добавлена позже');
}

// Обработка ошибок
window.addEventListener('error', function(e) {
    console.error('Ошибка JavaScript:', e.error);
});

// Предотвращение случайного закрытия при наличии несохраненных изменений
// Функция печати комикса
function printComic() {
    // Скрываем элементы управления и интерфейс
    const elementsToHide = document.querySelectorAll('.text-input-section, .controls, .header, .footer, .instructions');
    elementsToHide.forEach(el => {
        el.style.display = 'none';
    });
    
    // Настраиваем стили для печати
    document.body.style.background = 'white';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    
    // Принудительно показываем хвостики для печати
    forceShowTails();
    
    // Небольшая задержка для применения стилей
    setTimeout(() => {
        // Открываем диалог печати
        window.print();
        
        // Восстанавливаем элементы после печати
        elementsToHide.forEach(el => {
            el.style.display = '';
        });
        
        // Восстанавливаем стили
        document.body.style.background = '';
        document.body.style.margin = '';
        document.body.style.padding = '';
    }, 100);
}

window.addEventListener('beforeunload', function(e) {
    const hasUnsavedChanges = document.querySelectorAll('input[type="text"]:not([value=""])').length > 0;
    if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'У вас есть несохраненные изменения. Вы уверены, что хотите покинуть страницу?';
    }
});
