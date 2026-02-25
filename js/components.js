// Компоненты для рендеринга
const Components = {
    renderNav() {
        const navLinks = document.getElementById('navLinks');
        if (Storage.currentUser) {
            navLinks.innerHTML = `
                <a href="#" data-page="feed">Лента</a>
                <a href="#" data-page="profile">Мой профиль</a>
                <a href="#" data-page="new-post">Новый пост</a>
                <span>👤 ${Storage.currentUser.username}</span>
                <button class="btn btn-outline" onclick="App.logout()">Выйти</button>
            `;
        } else {
            navLinks.innerHTML = `
                <a href="#" data-page="feed">Лента</a>
                <a href="#" data-page="login">Вход</a>
                <a href="#" data-page="register">Регистрация</a>
            `;
        }
    },

    renderLogin() {
        return `
            <div class="form-container" style="max-width: 400px;">
                <h2>Вход в систему</h2>
                <form id="loginForm">
                    <div class="form-group">
                        <label>Имя пользователя</label>
                        <input type="text" id="username" placeholder="Введите имя пользователя" required autofocus>
                    </div>
                    <div class="form-group">
                        <label>Пароль</label>
                        <input type="password" id="password" placeholder="Введите пароль" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Войти</button>
                </form>
                <p style="text-align: center; margin-top: 20px;">
                    Нет аккаунта? <a href="#" data-page="register" style="color: #0066cc;">Зарегистрироваться</a>
                </p>
            </div>
        `;
    },

    renderRegister() {
        return `
            <div class="form-container" style="max-width: 400px;">
                <h2>Регистрация</h2>
                <form id="registerForm">
                    <div class="form-group">
                        <label>Имя пользователя</label>
                        <input type="text" id="username" placeholder="Придумайте имя пользователя" required autofocus>
                    </div>
                    <div class="form-group">
                        <label>Пароль</label>
                        <input type="password" id="password" placeholder="Придумайте пароль" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Зарегистрироваться</button>
                </form>
                <p style="text-align: center; margin-top: 20px;">
                    Уже есть аккаунт? <a href="#" data-page="login" style="color: #0066cc;">Войти</a>
                </p>
            </div>
        `;
    },

    renderNewPost() {
        return `
            <div class="form-container">
                <h2>Создать новый пост</h2>
                <form id="newPostForm">
                    <div class="form-group">
                        <label for="title">Заголовок</label>
                        <input type="text" id="title" placeholder="Введите заголовок поста" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="content">Содержание</label>
                        <textarea id="content" placeholder="Что у вас нового?" required></textarea>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="tags">Теги (через запятую)</label>
                            <input type="text" id="tags" placeholder="наука, технологии, жизнь">
                        </div>
                        
                        <div class="form-group">
                            <label for="image">URL изображения (опционально)</label>
                            <input type="url" id="image" placeholder="https://example.com/image.jpg">
                        </div>
                    </div>
                    
                    <div class="form-group form-check">
                        <input type="checkbox" id="isPrivate">
                        <label for="isPrivate">Сделать пост приватным (только для подписчиков)</label>
                    </div>
                    
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <button type="submit" class="btn btn-primary">Опубликовать</button>
                        <button type="button" class="btn btn-outline" onclick="App.navigateTo('feed')">Отмена</button>
                    </div>
                </form>
            </div>
        `;
    },

    renderPost(post, isOwner = false) {
        const author = Storage.users.find(u => u.id === post.authorId);
        const comments = Storage.getPostComments(post.id);
        const isSubscribed = Storage.isSubscribed(post.authorId);
        const isLiked = post.likedBy?.includes(Storage.currentUser?.id);
        
        return `
            <div class="post-card" data-post-id="${post.id}">
                <div class="post-header">
                    <div>
                        <span class="post-author">${author ? author.username : 'Неизвестный автор'}</span>
                        ${post.isPrivate ? '<span class="private-badge">🔒 Приватный</span>' : ''}
                        ${post.updatedAt ? '<span class="edited-badge">ред.</span>' : ''}
                    </div>
                    <span class="post-date">${new Date(post.createdAt).toLocaleString()}</span>
                </div>
                
                <h3 class="post-title">${post.title}</h3>
                
                ${post.image ? `<img src="${post.image}" alt="${post.title}" style="max-width: 100%; border-radius: 4px; margin-bottom: 15px;">` : ''}
                
                <div class="post-content">${post.content.replace(/\n/g, '<br>')}</div>
                
                <div class="post-tags">
                    ${post.tags && post.tags.length ? 
                        post.tags.map(tag => 
                            `<span class="tag" onclick="App.filterByTag('${tag}')">#${tag}</span>`
                        ).join('') : 
                        '<span style="color: #999; font-size: 12px;">Нет тегов</span>'
                    }
                </div>
                
                <div class="post-stats">
                    <span class="stat">👁️ ${post.views || 0}</span>
                    <span class="stat">❤️ ${post.likes || 0}</span>
                    <span class="stat">💬 ${comments.length}</span>
                </div>
                
                <div style="display: flex; gap: 10px; align-items: center;">
                    ${Storage.currentUser ? `
                        <button class="btn btn-outline btn-sm" onclick="App.toggleLike('${post.id}')">
                            ${isLiked ? '❤️ Убрать лайк' : '🤍 Лайк'}
                        </button>
                    ` : ''}
                    
                    ${!isOwner && Storage.currentUser && post.authorId !== Storage.currentUser.id ? `
                        <button class="btn btn-outline btn-sm" onclick="App.toggleSubscribe('${post.authorId}')">
                            ${isSubscribed ? '✓ Отписаться' : '+ Подписаться'}
                        </button>
                    ` : ''}
                </div>

                ${isOwner ? `
                    <div class="post-actions">
                        <button class="btn btn-outline btn-sm" onclick="App.editPost('${post.id}')">Редактировать</button>
                        <button class="btn btn-danger btn-sm" onclick="App.deletePost('${post.id}')">Удалить</button>
                    </div>
                ` : ''}

                <div class="comments-section">
                    <h4>Комментарии (${comments.length})</h4>
                    
                    ${comments.length ? comments.map(comment => {
                        const commentAuthor = Storage.users.find(u => u.id === comment.authorId);
                        return `
                            <div class="comment">
                                <div class="comment-author">${commentAuthor?.username}</div>
                                <div class="comment-text">${comment.content}</div>
                                <div class="comment-date">${new Date(comment.createdAt).toLocaleString()}</div>
                            </div>
                        `;
                    }).join('') : '<p style="color: #999; text-align: center;">Нет комментариев</p>'}
                    
                    ${Storage.currentUser ? `
                        <form class="comment-form" onsubmit="App.addComment(event, '${post.id}')">
                            <input type="text" placeholder="Написать комментарий..." required>
                            <button type="submit" class="btn btn-primary">Отправить</button>
                        </form>
                    ` : ''}
                </div>
            </div>
        `;
    },

    renderFeed() {
        const posts = Storage.getFeedPosts();
        const popularTags = Storage.getPopularTags();
        const users = Storage.users.filter(u => u.id !== Storage.currentUser?.id);
        
        return `
            <div class="posts-container">
                <div class="posts-list">
                    ${posts.length ? posts.map(post => this.renderPost(post)).join('') : `
                        <div style="text-align: center; padding: 40px; background: white; border-radius: 8px;">
                            <p style="font-size: 18px; color: #666;">Нет постов для отображения</p>
                            ${Storage.currentUser ? `
                                <button class="btn btn-primary" onclick="App.navigateTo('new-post')" style="margin-top: 20px;">
                                    Создать первый пост
                                </button>
                            ` : ''}
                        </div>
                    `}
                </div>
                
                <div class="sidebar">
                    <h3>Пользователи</h3>
                    <div class="users-list">
                        ${users.length ? users.map(user => {
                            const isSubscribed = Storage.isSubscribed(user.id);
                            const stats = Storage.getUserStats(user.id);
                            return `
                                <div class="user-item">
                                    <div class="user-info">
                                        <span class="user-name">${user.username}</span>
                                        <span class="user-stats">${stats.postsCount} постов</span>
                                    </div>
                                    ${Storage.currentUser ? `
                                        <button class="btn btn-outline btn-sm" onclick="App.toggleSubscribe('${user.id}')">
                                            ${isSubscribed ? 'Отписаться' : 'Подписаться'}
                                        </button>
                                    ` : ''}
                                </div>
                            `;
                        }).join('') : '<p style="color: #666;">Нет других пользователей</p>'}
                    </div>
                    
                    ${popularTags.length > 0 ? `
                        <h3 style="margin-top: 30px;">Популярные теги</h3>
                        <div class="tags-cloud">
                            ${popularTags.map(({tag, count}) => `
                                <span class="tag-cloud-item" onclick="App.filterByTag('${tag}')" style="--weight: ${Math.min(3, Math.ceil(count/2))}">
                                    #${tag} (${count})
                                </span>
                            `).join('')}
                        </div>
                        
                        ${popularTags.length > 5 ? `
                            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="App.showAllTags()">
                                Показать все теги
                            </button>
                        ` : ''}
                    ` : ''}
                </div>
            </div>
        `;
    },

    renderProfile() {
        if (!Storage.currentUser) return '';
        
        const userPosts = Storage.getUserPosts(Storage.currentUser.id);
        const stats = Storage.getUserStats(Storage.currentUser.id);
        
        return `
            <div>
                <div class="profile-header">
                    <div class="profile-avatar">
                        ${Storage.currentUser.username[0].toUpperCase()}
                    </div>
                    <div class="profile-info">
                        <h2>${Storage.currentUser.username}</h2>
                        <div class="profile-stats">
                            <div class="stat-item">
                                <div class="stat-value">${stats.postsCount}</div>
                                <div class="stat-label">постов</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${stats.followers}</div>
                                <div class="stat-label">подписчиков</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${stats.following}</div>
                                <div class="stat-label">подписок</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${stats.totalLikes}</div>
                                <div class="stat-label">лайков</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3>Мои посты</h3>
                    <button class="btn btn-primary" onclick="App.navigateTo('new-post')">+ Новый пост</button>
                </div>
                
                <div class="posts-list">
                    ${userPosts.length ? userPosts.map(post => this.renderPost(post, true)).join('') : `
                        <div style="text-align: center; padding: 40px; background: white; border-radius: 8px;">
                            <p style="font-size: 18px; color: #666;">У вас пока нет постов</p>
                            <button class="btn btn-primary" onclick="App.navigateTo('new-post')" style="margin-top: 20px;">
                                Создать первый пост
                            </button>
                        </div>
                    `}
                </div>
            </div>
        `;
    },

    renderAllTags() {
        const allTags = Storage.getAllTags();
        
        return `
            <div>
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
                    <button class="btn btn-outline" onclick="App.navigateTo('feed')">← Назад</button>
                    <h2>Все теги</h2>
                </div>
                
                <div style="background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <div class="tags-cloud" style="justify-content: center;">
                        ${allTags.map(({tag, count}) => `
                            <span class="tag-cloud-item" onclick="App.filterByTag('${tag}')" style="--weight: ${Math.min(3, Math.ceil(count/2))}; font-size: ${14 + count}px;">
                                #${tag} (${count})
                            </span>
                        `).join('')}
                    </div>
                    
                    ${allTags.length === 0 ? '<p style="text-align: center; color: #666;">Пока нет ни одного тега</p>' : ''}
                </div>
            </div>
        `;
    }
};