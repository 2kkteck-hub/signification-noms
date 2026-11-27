// ==========================================
// Application Signification des Noms et Prénoms
// Version avec Supabase
// ==========================================

// Configuration Supabase
const SUPABASE_URL = 'https://fffkoozdmugfdmrnuphf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmZmtvb3pkbXVnZmRtcm51cGhmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzODQ5MTcsImV4cCI6MjEwNDk2MDkxN30.RHY8iXU9gsPxmpTXJLJXAbntNFybPBnk_rY5XJyn_FU';

// Initialiser le client Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', async () => {
    // Éléments DOM
    const searchInput = document.getElementById('searchInput');
    const searchForm = document.getElementById('searchForm');
    const searchSuggestions = document.getElementById('searchSuggestions');
    const quickSearch = document.getElementById('quickSearch');
    const quickResults = document.getElementById('quickResults');
    const discoveryInput = document.getElementById('discoveryInput');
    const discoveryBtn = document.getElementById('discoveryBtn');
    const randomBtn = document.getElementById('randomBtn');
    const popularGrid = document.getElementById('popularGrid');
    const favoritesGrid = document.getElementById('favoritesGrid');
    const historyGrid = document.getElementById('historyGrid');
    const modal = document.getElementById('nameModal');
    const modalClose = document.getElementById('modalClose');
    const modalFavBtn = document.getElementById('modalFavBtn');
    const modalShareBtn = document.getElementById('modalShareBtn');

    // État de l'application
    let currentNom = null;
    let favorites = JSON.parse(localStorage.getItem('noms_favoris')) || [];
    let history = JSON.parse(localStorage.getItem('noms_historique')) || [];

    // Mettre à jour le compteur de noms
    await updateStatCount();

    // ==========================================
    // Fonctions Supabase
    // ==========================================

    // Mettre à jour le compteur de noms
    async function updateStatCount() {
        try {
            const { count, error } = await supabase
                .from('noms')
                .select('*', { count: 'exact', head: true });
            
            if (!error && count) {
                document.getElementById('statCount').textContent = count.toLocaleString() + '+';
            }
        } catch (err) {
            console.error('Erreur comptage:', err);
        }
    }

    // Rechercher un nom par ID
    async function findNomById(id) {
        try {
            const { data, error } = await supabase
                .from('noms')
                .select('*')
                .eq('id', id)
                .single();
            
            if (error) throw error;
            return data;
        } catch (err) {
            console.error('Erreur recherche ID:', err);
            return null;
        }
    }

    // Rechercher des noms par texte
    async function searchNoms(query) {
        if (!query) return [];
        try {
            const { data, error } = await supabase
                .from('noms')
                .select('*')
                .ilike('nom', `%${query}%`)
                .limit(10);
            
            if (error) throw error;
            return data || [];
        } catch (err) {
            console.error('Erreur recherche:', err);
            return [];
        }
    }

    // Récupérer tous les noms (pour la grille populaire)
    async function getAllNoms() {
        try {
            const { data, error } = await supabase
                .from('noms')
                .select('*')
                .order('nom', { ascending: true });
            
            if (error) throw error;
            return data || [];
        } catch (err) {
            console.error('Erreur récupération noms:', err);
            return [];
        }
    }

    // ==========================================
    // Fonctions utilitaires (inchangées)
    // ==========================================

    function addToHistory(nom) {
        history = history.filter(h => h.id !== nom.id);
        history.unshift(nom);
        if (history.length > 20) history.pop();
        localStorage.setItem('noms_historique', JSON.stringify(history));
        renderHistory();
    }

    function isFavorite(id) {
        return favorites.some(f => f.id === id);
    }

    function toggleFavorite(nom) {
        if (isFavorite(nom.id)) {
            favorites = favorites.filter(f => f.id !== nom.id);
            modalFavBtn.textContent = '⭐ Ajouter aux favoris';
            modalFavBtn.classList.remove('active');
        } else {
            favorites.push(nom);
            localStorage.setItem('noms_favoris', JSON.stringify(favorites));
            modalFavBtn.textContent = '✅ Retirer des favoris';
            modalFavBtn.classList.add('active');
        }
        renderFavorites();
        renderPopular();
    }

    // ==========================================
    // Rendu des sections (avec données Supabase)
    // ==========================================

    async function renderPopular() {
        const noms = await getAllNoms();
        popularGrid.innerHTML = noms.slice(0, 12).map(nom => `
            <div class="name-card" onclick="openNomDetail('${nom.id}')">
                <h3>${nom.nom}</h3>
                <span class="name-origin">${nom.origine}</span>
                <p class="name-meaning">${nom.signification}</p>
                <div class="name-actions">
                    <button class="btn-detail">Voir le détail</button>
                    <button class="btn-fav ${isFavorite(nom.id) ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavoriteUI('${nom.id}')">⭐</button>
                </div>
            </div>
        `).join('');
    }

    async function renderFavorites() {
        const section = document.getElementById('favoritesSection');
        if (favorites.length === 0) {
            section.style.display = 'none';
            return;
        }
        section.style.display = 'block';
        favoritesGrid.innerHTML = favorites.map(nom => `
            <div class="name-card" onclick="openNomDetail('${nom.id}')">
                <h3>${nom.nom}</h3>
                <span class="name-origin">${nom.origine}</span>
                <p class="name-meaning">${nom.signification}</p>
                <div class="name-actions">
                    <button class="btn-detail">Voir le détail</button>
                    <button class="btn-fav active" onclick="event.stopPropagation(); toggleFavoriteUI('${nom.id}')">⭐</button>
                </div>
            </div>
        `).join('');
    }

    async function renderHistory() {
        const section = document.getElementById('historySection');
        if (history.length === 0) {
            section.style.display = 'none';
            return;
        }
        section.style.display = 'block';
        historyGrid.innerHTML = history.map(nom => `
            <div class="name-card" onclick="openNomDetail('${nom.id}')">
                <h3>${nom.nom}</h3>
                <span class="name-origin">${nom.origine}</span>
                <p class="name-meaning">${nom.signification}</p>
                <div class="name-actions">
                    <button class="btn-detail">Voir le détail</button>
                    <button class="btn-fav ${isFavorite(nom.id) ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavoriteUI('${nom.id}')">⭐</button>
                </div>
            </div>
        `).join('');
    }

    // ==========================================
    // Modal / Détail du nom (async)
    // ==========================================

    window.openNomDetail = async function(id) {
        const nom = await findNomById(id);
        if (!nom) return;

        currentNom = nom;
        addToHistory(nom);

        // Remplir le modal
        document.getElementById('modalName').textContent = nom.nom;
        document.getElementById('modalSignification').textContent = nom.signification;
        document.getElementById('modalOrigine').textContent = nom.origine;
        document.getElementById('modalGenre').textContent = nom.genre.charAt(0).toUpperCase() + nom.genre.slice(1);
        document.getElementById('modalPopularite').textContent = nom.popularite;
        document.getElementById('modalFete').textContent = nom.fete;
        document.getElementById('modalVariantes').textContent = nom.variantes;
        document.getElementById('modalCelebres').textContent = nom.celebres;
        document.getElementById('modalEtymologie').textContent = nom.etymologie;

        // Badge genre
        const genreBadge = document.getElementById('modalGender');
        genreBadge.textContent = nom.genre.charAt(0).toUpperCase() + nom.genre.slice(1);
        genreBadge.className = 'gender-badge ' + nom.genre;

        // Bouton favori
        if (isFavorite(nom.id)) {
            modalFavBtn.textContent = '✅ Retirer des favoris';
            modalFavBtn.classList.add('active');
        } else {
            modalFavBtn.textContent = '⭐ Ajouter aux favoris';
            modalFavBtn.classList.remove('active');
        }

        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    };

    modalClose.addEventListener('click', () => {
        modal.classList.remove('open');
        document.body.style.overflow = 'auto';
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('open');
            document.body.style.overflow = 'auto';
        }
    });

    modalFavBtn.addEventListener('click', () => {
        if (currentNom) {
            toggleFavorite(currentNom);
        }
    });

    modalShareBtn.addEventListener('click', () => {
        if (currentNom) {
            const text = `Découvre la signification du prénom "${currentNom.nom}" : ${currentNom.signification} (Origine : ${currentNom.origine})`;
            if (navigator.share) {
                navigator.share({
                    title: `Signification de ${currentNom.nom}`,
                    text: text,
                    url: window.location.href
                });
            } else {
                navigator.clipboard.writeText(text).then(() => {
                    alert('Texte copié dans le presse-papiers !');
                });
            }
        }
    });

    // ==========================================
    // Recherche avec suggestions (async)
    // ==========================================

    async function showSuggestions(container, results) {
        if (results.length === 0) {
            container.style.display = 'none';
            return;
        }
        container.innerHTML = results.map(nom => `
            <div class="suggestion-item" onclick="openNomDetail('${nom.id}')">
                <strong>${nom.nom}</strong><br>
                <small style="color:#6b7280;">${nom.origine}</small>
            </div>
        `).join('');
        container.style.display = 'block';
    }

    // Barre de navigation
    searchInput.addEventListener('input', async (e) => {
        const results = await searchNoms(e.target.value);
        showSuggestions(searchSuggestions, results);
    });

    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const results = await searchNoms(searchInput.value);
        if (results.length > 0) {
            await openNomDetail(results[0].id);
            searchSuggestions.style.display = 'none';
            searchInput.value = '';
        } else {
            alert('Aucun nom trouvé avec ce terme. Essayez un autre nom !');
        }
    });

    // Cliquer en dehors des suggestions
    document.addEventListener('click', (e) => {
        if (!searchForm.contains(e.target)) {
            searchSuggestions.style.display = 'none';
        }
        if (!quickSearch.contains(e.target) && !quickResults.contains(e.target)) {
            quickResults.style.display = 'none';
        }
    });

    // Recherche rapide (hero)
    quickSearch.addEventListener('input', async (e) => {
        const results = await searchNoms(e.target.value);
        showSuggestions(quickResults, results);
    });

    // ==========================================
    // Bouton aléatoire (async)
    // ==========================================

    randomBtn.addEventListener('click', async () => {
        const noms = await getAllNoms();
        if (noms.length > 0) {
            const randomIndex = Math.floor(Math.random() * noms.length);
            await openNomDetail(noms[randomIndex].id);
        }
    });

    discoveryBtn.addEventListener('click', async () => {
        const value = discoveryInput.value.trim();
        if (!value) {
            alert('Veuillez entrer un nom ou prénom !');
            return;
        }
        const results = await searchNoms(value);
        if (results.length > 0) {
            await openNomDetail(results[0].id);
            discoveryInput.value = '';
        } else {
            alert(`Je n'ai pas trouvé "${value}" dans ma base de données. Essayez un autre nom !`);
        }
    });

    discoveryInput.addEventListener('keypress', async (e) => {
        if (e.key === 'Enter') discoveryBtn.click();
    });

    // ==========================================
    // Vider favoris et historique
    // ==========================================

    document.getElementById('clearFavorites').addEventListener('click', () => {
        if (confirm('Vider tous vos favoris ?')) {
            favorites = [];
            localStorage.removeItem('noms_favoris');
            renderFavorites();
            renderPopular();
        }
    });

    document.getElementById('clearHistory').addEventListener('click', () => {
        if (confirm('Effacer votre historique ?')) {
            history = [];
            localStorage.removeItem('noms_historique');
            renderHistory();
        }
    });

    // ==========================================
    // Initialisation
    // ==========================================

    renderPopular();
    renderFavorites();
    renderHistory();

    // Exposer toggleFavoriteUI globalement
    window.toggleFavoriteUI = async function(id) {
        const nom = await findNomById(id);
        if (nom) toggleFavorite(nom);
    };
});
