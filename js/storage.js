// Хранилище данных
const Storage = {
    users: JSON.parse(localStorage.getItem('users')) || [
        { id: '1', username: 'admin', password: 'admin123', createdAt: new Date().toISOString() },
        { id: '2', username: 'user1', password: 'user123', createdAt: new Date().toISOString() }
    ],
    posts: JSON.parse(localStorage.getItem('posts')) || [],
    subscriptions: JSON.parse(localStorage.getItem('subscriptions')) || [],
    comments: JSON.parse(localStorage.getItem('comments')) || [],
    currentUser: JSON.parse(sessionStorage.getItem('currentUser')) || null,

    save() {
        localStorage.setItem('users', JSON.stringify(this.users));
        localStorage.setItem('posts', JSON.stringify(this.posts));
        localStorage.setItem('subscriptions', JSON.stringify(this.subscriptions));
        localStorage.setItem('comments', JSON.stringify(this.comments));
    },

    generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    },

    // Методы для работы с постами
    createPost(postData) {
        const newPost = {
            id: this.generateId(),
            authorId: this.currentUser.id,
            ...postData,
            createdAt: new Date().toISOString(),
            updatedAt: null,
            likes: 0,
            views: 0,
            likedBy: []
        };
        
        this.posts.push(newPost);
        this.save();
        return newPost;
    },

    updatePost(postId, updates) {
        const post = this.posts.find(p => p.id === postId);
        if (post) {
            Object.assign(post, updates, { updatedAt: new Date().toISOString() });
            this.save();
            return post;
        }
        return null;
    },

    deletePost(postId) {
        this.posts = this.posts.filter(p => p.id !== postId);
        this.comments = this.comments.filter(c => c.postId !== postId);
        this.save();
    },

    getPostById(postId) {
        return this.posts.find(p => p.id === postId);
    },

    getUserPosts(userId) {
        return this.posts.filter(p => p.authorId === userId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    getFeedPosts() {
        if (!this.currentUser) {
            return this.posts
                .filter(p => !p.isPrivate)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        const followingIds = this.subscriptions
            .filter(s => s.followerId === this.currentUser.id)
            .map(s => s.followingId);

        return this.posts
            .filter(p => !p.isPrivate || p.authorId === this.currentUser.id || followingIds.includes(p.authorId))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    addComment(postId, content) {
        const newComment = {
            id: this.generateId(),
            postId,
            authorId: this.currentUser.id,
            content,
            createdAt: new Date().toISOString()
        };
        
        this.comments.push(newComment);
        this.save();
        return newComment;
    },

    getPostComments(postId) {
        return this.comments
            .filter(c => c.postId === postId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    toggleSubscribe(userId) {
        const existingSub = this.subscriptions.find(
            s => s.followerId === this.currentUser.id && s.followingId === userId
        );

        if (existingSub) {
            this.subscriptions = this.subscriptions.filter(s => s !== existingSub);
            return false; // отписались
        } else {
            this.subscriptions.push({
                id: this.generateId(),
                followerId: this.currentUser.id,
                followingId: userId,
                createdAt: new Date().toISOString()
            });
            return true; // подписались
        }
    },

    isSubscribed(userId) {
        return this.subscriptions.some(
            s => s.followerId === this.currentUser?.id && s.followingId === userId
        );
    },

    // Метод получения всех тегов
    getAllTags() {
        const tags = new Map(); // Используем Map для хранения тегов и их популярности
        
        this.posts.forEach(post => {
            if (post.tags && Array.isArray(post.tags)) {
                post.tags.forEach(tag => {
                    const cleanTag = tag.toLowerCase().trim();
                    if (cleanTag) {
                        tags.set(cleanTag, (tags.get(cleanTag) || 0) + 1);
                    }
                });
            }
        });
        
        // Возвращаем массив тегов с количеством использований
        return Array.from(tags.entries())
            .map(([tag, count]) => ({ tag, count }))
            .sort((a, b) => b.count - a.count); // Сортируем по популярности
    },

    // Метод получения постов по тегу
    getPostsByTag(tag) {
        if (!tag) return [];
        
        const searchTag = tag.toLowerCase().trim();
        // console.log('Поиск по тегу:', searchTag);
        
        const feedPosts = this.getFeedPosts();
        
        const filteredPosts = feedPosts.filter(post => {
            if (!post.tags || !Array.isArray(post.tags)) return false;
            
            // Приводим все теги поста к нижнему регистру для сравнения
            const postTags = post.tags.map(t => t.toLowerCase().trim());
            return postTags.includes(searchTag);
        });
        
        // console.log('Найдено постов:', filteredPosts.length);
        return filteredPosts;
    },

    incrementPostViews(postId) {
        const post = this.getPostById(postId);
        if (post) {
            post.views = (post.views || 0) + 1;
            this.save();
        }
    },

    toggleLike(postId) {
        const post = this.getPostById(postId);
        if (!post || !this.currentUser) return false;

        const likedBy = post.likedBy || [];
        const userIndex = likedBy.indexOf(this.currentUser.id);

        if (userIndex === -1) {
            likedBy.push(this.currentUser.id);
            post.likes = (post.likes || 0) + 1;
        } else {
            likedBy.splice(userIndex, 1);
            post.likes = (post.likes || 0) - 1;
        }

        post.likedBy = likedBy;
        this.save();
        return userIndex === -1;
    },

    getUserStats(userId) {
        const posts = this.getUserPosts(userId);
        const followers = this.subscriptions.filter(s => s.followingId === userId).length;
        const following = this.subscriptions.filter(s => s.followerId === userId).length;
        
        return {
            postsCount: posts.length,
            followers,
            following,
            totalLikes: posts.reduce((sum, p) => sum + (p.likes || 0), 0),
            totalViews: posts.reduce((sum, p) => sum + (p.views || 0), 0)
        };
    },

    // Метод для получения популярных тегов
    getPopularTags(limit = 10) {
        const tags = this.getAllTags();
        return tags.slice(0, limit);
    }
};