// Основной компонент приложения
const App = {
    init() {
        this.render();
        this.bindEvents();
    },

    render() {
        Components.renderNav();
        this.renderContent();
    },

    bindEvents() {
        // Делегирование событий для навигации
        document.addEventListener('click', (e) => {
            const link = e.target.closest('[data-page]');
            if (link) {
                e.preventDefault();
                const page = link.dataset.page;
                this.navigateTo(page);
            }
        });
    },

    navigateTo(page) {
        window.location.hash = page;
        this.renderContent();
    },

    renderContent() {
        const hash = window.location.hash.slice(1) || 'feed';
        const container = document.getElementById('app');

        if (!Storage.currentUser && ['profile', 'new-post'].includes(hash)) {
            this.navigateTo('login');
            return;
        }

        // Проверяем, является ли хэш тегом
        if (hash.startsWith('tag/')) {
            // Декодируем тег из URL
            const encodedTag = hash.replace('tag/', '');
            const tag = decodeURIComponent(encodedTag);
            // console.log('Фильтрация по тегу:', tag);
            container.innerHTML = this.renderTagPage(tag);
            return;
        }

        switch(hash) {
            case 'login':
                container.innerHTML = Components.renderLogin();
                this.bindLoginForm();
                break;
            case 'register':
                container.innerHTML = Components.renderRegister();
                this.bindRegisterForm();
                break;
            case 'profile':
                container.innerHTML = Components.renderProfile();
                break;
            case 'new-post':
                container.innerHTML = Components.renderNewPost();
                this.bindNewPostForm();
                break;
            default:
                container.innerHTML = Components.renderFeed();
        }
    },

    // Метод для рендеринга страницы с тегами
    renderTagPage(tag) {
        const posts = Storage.getPostsByTag(tag);
        
        if (posts.length === 0) {
            return `
                <div>
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
                        <button class="btn btn-outline" onclick="App.navigateTo('feed')">← Назад к ленте</button>
                    </div>
                    <div style="text-align: center; padding: 40px; background: white; border-radius: 8px;">
                        <h2>Посты с тегом: #${tag}</h2>
                        <p style="font-size: 18px; color: #666; margin-top: 20px;">
                            Нет постов с этим тегом
                        </p>
                        <button class="btn btn-primary" onclick="App.navigateTo('new-post')" style="margin-top: 20px;">
                            Создать пост с тегом #${tag}
                        </button>
                    </div>
                </div>
            `;
        }

        return `
            <div>
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
                    <button class="btn btn-outline" onclick="App.navigateTo('feed')">← Назад к ленте</button>
                    <h2>Посты с тегом: #${tag}</h2>
                    <span style="background: #0066cc; color: white; padding: 4px 8px; border-radius: 4px;">
                        Найдено: ${posts.length}
                    </span>
                </div>
                
                <div class="posts-list">
                    ${posts.map(post => Components.renderPost(post)).join('')}
                </div>
            </div>
        `;
    },

    bindLoginForm() {
        const form = document.getElementById('loginForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;

                const user = Storage.users.find(u => u.username === username && u.password === password);
                
                if (user) {
                    Storage.currentUser = user;
                    sessionStorage.setItem('currentUser', JSON.stringify(user));
                    Notification.show('Успешный вход!', 'success');
                    this.navigateTo('feed');
                } else {
                    Notification.show('Неверное имя пользователя или пароль', 'error');
                }
            });
        }
    },

    bindRegisterForm() {
        const form = document.getElementById('registerForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;

                if (username.length < 3) {
                    Notification.show('Имя пользователя должно быть не менее 3 символов', 'error');
                    return;
                }

                if (password.length < 6) {
                    Notification.show('Пароль должен быть не менее 6 символов', 'error');
                    return;
                }

                if (Storage.users.some(u => u.username === username)) {
                    Notification.show('Пользователь уже существует', 'error');
                    return;
                }

                const newUser = {
                    id: Storage.generateId(),
                    username,
                    password,
                    createdAt: new Date().toISOString()
                };

                Storage.users.push(newUser);
                Storage.save();
                
                Notification.show('Регистрация успешна! Теперь войдите.', 'success');
                this.navigateTo('login');
            });
        }
    },

    bindNewPostForm() {
        const form = document.getElementById('newPostForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const loader = Notification.loading('Публикация поста...');
                
                try {
                    // Обработка тегов - убираем лишние пробелы и приводим к нижнему регистру
                    const tags = document.getElementById('tags').value
                        .split(',')
                        .map(t => t.trim().toLowerCase())
                        .filter(t => t.length > 0);

                    const image = document.getElementById('image')?.value || '';

                    const postData = {
                        title: document.getElementById('title').value,
                        content: document.getElementById('content').value,
                        tags: tags,
                        image: image,
                        isPrivate: document.getElementById('isPrivate').checked,
                        likes: 0,
                        views: 0,
                        likedBy: []
                    };

                    Storage.createPost(postData);
                    
                    Notification.show('Пост успешно опубликован!', 'success');
                    this.navigateTo('feed');
                } catch (error) {
                    console.error('Ошибка при публикации:', error);
                    Notification.show('Ошибка при публикации поста', 'error');
                } finally {
                    loader.hide();
                }
            });
        }
    },

    async toggleSubscribe(userId) {
        if (!Storage.currentUser) {
            Notification.show('Необходимо войти в систему', 'error');
            return;
        }

        const isSubscribed = Storage.toggleSubscribe(userId);
        Storage.save();
        
        Notification.show(
            isSubscribed ? 'Вы подписались на пользователя' : 'Вы отписались от пользователя',
            'success'
        );
        
        this.renderContent();
    },

    async deletePost(postId) {
        const confirmed = await Notification.confirm('Вы уверены, что хотите удалить этот пост?');
        
        if (confirmed) {
            Storage.deletePost(postId);
            Notification.show('Пост удален', 'success');
            this.renderContent();
        }
    },

    editPost(postId) {
        const post = Storage.getPostById(postId);
        if (!post) return;

        // Создаем модальное окно для редактирования
        const modal = document.createElement('div');
        modal.className = 'modal active';
        
        modal.innerHTML = `
            <div class="modal-content">
                <span class="modal-close" onclick="this.closest('.modal').remove()">&times;</span>
                <h2>Редактировать пост</h2>
                <form id="editPostForm">
                    <div class="form-group">
                        <label>Заголовок</label>
                        <input type="text" id="editTitle" value="${post.title.replace(/"/g, '&quot;')}" required>
                    </div>
                    <div class="form-group">
                        <label>Содержание</label>
                        <textarea id="editContent" required>${post.content.replace(/"/g, '&quot;')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Теги (через запятую)</label>
                        <input type="text" id="editTags" value="${post.tags ? post.tags.join(', ') : ''}">
                    </div>
                    <button type="submit" class="btn btn-primary">Сохранить</button>
                    <button type="button" class="btn btn-outline" onclick="this.closest('.modal').remove()">Отмена</button>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        document.getElementById('editPostForm').addEventListener('submit', (e) => {
            e.preventDefault();
            
            const newTags = document.getElementById('editTags').value
                .split(',')
                .map(t => t.trim().toLowerCase())
                .filter(t => t.length > 0);
            
            post.title = document.getElementById('editTitle').value;
            post.content = document.getElementById('editContent').value;
            post.tags = newTags;
            post.updatedAt = new Date().toISOString();
            
            Storage.save();
            modal.remove();
            Notification.show('Пост обновлен', 'success');
            this.renderContent();
        });
    },

    addComment(event, postId) {
        event.preventDefault();
        const input = event.target.querySelector('input');
        const content = input.value.trim();

        if (!content) {
            Notification.show('Комментарий не может быть пустым', 'error');
            return;
        }

        Storage.addComment(postId, content);
        
        input.value = '';
        Notification.show('Комментарий добавлен', 'success');
        this.renderContent();
    },

    toggleLike(postId) {
        if (!Storage.currentUser) {
            Notification.show('Необходимо войти в систему', 'error');
            return;
        }

        const liked = Storage.toggleLike(postId);
        Notification.show(liked ? '❤️ Лайк поставлен' : '💔 Лайк убран', 'info');
        this.renderContent();
    },

    // Метод фильтрации по тегу
    filterByTag(tag) {
        if (!tag) return;
        
        // Очищаем тег от символа #, если он есть
        const cleanTag = tag.replace(/^#/, '').trim().toLowerCase();
        
        // Кодируем тег для URL
        const encodedTag = encodeURIComponent(cleanTag);
        
        // Переходим на страницу с тегом
        this.navigateTo(`tag/${encodedTag}`);
        
        // console.log('Фильтрация по тегу:', cleanTag);
    },

    logout() {
        Storage.currentUser = null;
        sessionStorage.removeItem('currentUser');
        Notification.show('Выход выполнен', 'success');
        this.navigateTo('feed');
    },

    showAllTags() {
    this.navigateTo('tags');
},

};

// Инициализация приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', () => App.init());
window.addEventListener('hashchange', () => App.renderContent());