// Класс для уведомлений
class Notification {
    static show(message, type = 'success', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        // Добавляем иконку в зависимости от типа
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'error') icon = '❌';
        
        notification.innerHTML = `<span style="margin-right: 8px;">${icon}</span>${message}`;
        document.body.appendChild(notification);
        
        // Автоматическое скрытие
        setTimeout(() => {
            notification.style.animation = 'slideIn 0.3s reverse';
            setTimeout(() => notification.remove(), 300);
        }, duration);
        
        return notification;
    }

    static confirm(message) {
        return new Promise((resolve) => {
            // Создаем модальное окно подтверждения
            const modal = document.createElement('div');
            modal.className = 'modal active';
            modal.style.display = 'flex';
            modal.style.alignItems = 'center';
            modal.style.justifyContent = 'center';
            
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 400px; text-align: center;">
                    <p style="margin-bottom: 20px;">${message}</p>
                    <div style="display: flex; gap: 10px; justify-content: center;">
                        <button class="btn btn-primary confirm-yes">Да</button>
                        <button class="btn btn-outline confirm-no">Нет</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            modal.querySelector('.confirm-yes').addEventListener('click', () => {
                document.body.removeChild(modal);
                resolve(true);
            });
            
            modal.querySelector('.confirm-no').addEventListener('click', () => {
                document.body.removeChild(modal);
                resolve(false);
            });
        });
    }

    static loading(message = 'Загрузка...') {
        const loader = document.createElement('div');
        loader.className = 'modal active';
        loader.style.display = 'flex';
        loader.style.alignItems = 'center';
        loader.style.justifyContent = 'center';
        
        loader.innerHTML = `
            <div class="modal-content" style="max-width: 300px; text-align: center;">
                <div class="loading" style="border: none;">${message}</div>
            </div>
        `;
        
        document.body.appendChild(loader);
        
        return {
            hide: () => {
                if (loader.parentNode) {
                    document.body.removeChild(loader);
                }
            }
        };
    }
}