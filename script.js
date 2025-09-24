// Fidacuties Voting Application
class FidacutiesApp {
    constructor() {
        this.animals = [];
        this.selectedAnimal = null;
        this.apiBase = 'http://localhost:3000';
        
        // DOM elements
        this.elements = {
            animalsContainer: document.getElementById('animals-container'),
            noSelectionElement: document.getElementById('no-selection'),
            detailsContainer: document.getElementById('details-container'),
            animalImage: document.getElementById('animal-image'),
            animalName: document.getElementById('animal-name'),
            voteCount: document.getElementById('vote-count'),
            voteBtn: document.getElementById('vote-btn'),
            resetBtn: document.getElementById('reset-btn'),
            addAnimalForm: document.getElementById('add-animal-form')
        };
        
        this.init();
    }

    // Initialize the application
    init() {
        this.setupEventListeners();
        this.fetchAnimals();
    }

    // Setup all event listeners
    setupEventListeners() {
        // Vote button
        this.elements.voteBtn.addEventListener('click', () => {
            this.voteForAnimal();
        });
        
        // Reset votes button
        this.elements.resetBtn.addEventListener('click', () => {
            this.resetAnimalVotes();
        });
        
        // Add animal form
        this.elements.addAnimalForm.addEventListener('submit', (e) => {
            this.handleAddAnimal(e);
        });
    }

    // Fetch animals from the server
    async fetchAnimals() {
        try {
            this.showLoading();
            const response = await fetch(`${this.apiBase}/characters`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.animals = await response.json();
            this.renderAnimalList();
            this.hideDetails(); // Show "select animal" message initially
            
        } catch (error) {
            console.error('Error fetching animals:', error);
            this.showError('Failed to load animals. Using demo data instead.');
            this.loadDemoAnimals();
        }
    }

    // Show loading state
    showLoading() {
        this.elements.animalsContainer.innerHTML = '<div class="loading">Loading animals...</div>';
    }

    // Show error message
    showError(message) {
        this.elements.animalsContainer.innerHTML = `<div class="error">${message}</div>`;
    }

    // Load demo animals if server is unavailable
    loadDemoAnimals() {
        this.animals = [
            {
                id: 1,
                name: "Cute Puppy",
                image: "https://images.unsplash.com/photo-1517423738875-5ce310acd3da?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
                votes: 0
            },
            {
                id: 2,
                name: "Fluffy Kitten",
                image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
                votes: 0
            },
            {
                id: 3,
                name: "Happy Bunny",
                image: "https://images.unsplash.com/photo-1556838803-cc94986cb631?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
                votes: 0
            }
        ];
        this.renderAnimalList();
    }

    // Render the animal list
    renderAnimalList() {
        this.elements.animalsContainer.innerHTML = '';
        
        if (this.animals.length === 0) {
            this.elements.animalsContainer.innerHTML = '<div class="loading">No animals available</div>';
            return;
        }
        
        this.animals.forEach(animal => {
            const li = document.createElement('li');
            li.textContent = animal.name;
            li.className = 'animal-item';
            
            // Add active class if this is the selected animal
            if (this.selectedAnimal && this.selectedAnimal.id === animal.id) {
                li.classList.add('active');
            }
            
            // Click event to select animal
            li.addEventListener('click', () => {
                this.selectAnimal(animal.id);
            });
            
            this.elements.animalsContainer.appendChild(li);
        });
    }

    // Select an animal to show details
    selectAnimal(animalId) {
        const animal = this.animals.find(a => a.id === animalId);
        
        if (animal) {
            this.selectedAnimal = animal;
            this.updateAnimalDetails();
            this.renderAnimalList(); // Update active class in list
        }
    }

    // Update animal details in the UI
    updateAnimalDetails() {
        if (this.selectedAnimal) {
            this.elements.noSelectionElement.classList.add('hidden');
            this.elements.detailsContainer.classList.remove('hidden');
            
            this.elements.animalImage.src = this.selectedAnimal.image;
            this.elements.animalImage.alt = this.selectedAnimal.name;
            this.elements.animalName.textContent = this.selectedAnimal.name;
            this.elements.voteCount.textContent = this.selectedAnimal.votes || 0;
        }
    }

    // Hide details and show selection message
    hideDetails() {
        this.elements.noSelectionElement.classList.remove('hidden');
        this.elements.detailsContainer.classList.add('hidden');
    }

    // Vote for the selected animal
    async voteForAnimal() {
        if (!this.selectedAnimal) {
            alert('Please select an animal first!');
            return;
        }
        
        try {
            // Update locally first for instant feedback
            this.selectedAnimal.votes = (this.selectedAnimal.votes || 0) + 1;
            this.elements.voteCount.textContent = this.selectedAnimal.votes;
            
            // Update in the animals list
            const index = this.animals.findIndex(a => a.id === this.selectedAnimal.id);
            if (index !== -1) {
                this.animals[index] = this.selectedAnimal;
            }
            
            // Try to update on server
            await this.updateAnimalOnServer(this.selectedAnimal);
            
        } catch (error) {
            console.error('Error voting:', error);
            // Votes are still updated locally even if server fails
        }
    }

    // Reset votes for the selected animal
    async resetAnimalVotes() {
        if (!this.selectedAnimal) {
            alert('Please select an animal first!');
            return;
        }
        
        if (!confirm('Are you sure you want to reset votes for this animal?')) {
            return;
        }
        
        try {
            // Update locally first
            this.selectedAnimal.votes = 0;
            this.elements.voteCount.textContent = this.selectedAnimal.votes;
            
            // Update in the animals list
            const index = this.animals.findIndex(a => a.id === this.selectedAnimal.id);
            if (index !== -1) {
                this.animals[index] = this.selectedAnimal;
            }
            
            // Try to update on server
            await this.updateAnimalOnServer(this.selectedAnimal);
            
        } catch (error) {
            console.error('Error resetting votes:', error);
            // Votes are still reset locally even if server fails
        }
    }

    // Update animal on server
    async updateAnimalOnServer(animal) {
        try {
            const response = await fetch(`${this.apiBase}/characters/${animal.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    votes: animal.votes
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to update animal on server');
            }
            
        } catch (error) {
            console.warn('Server update failed, but local changes are preserved');
            // In a real app, you might want to queue these updates for later
        }
    }

    // Handle adding a new animal
    async handleAddAnimal(event) {
        event.preventDefault();
        
        const formData = new FormData(this.elements.addAnimalForm);
        const name = formData.get('name');
        const image = formData.get('image');
        
        if (!name || !image) {
            alert('Please fill in all fields');
            return;
        }
        
        const newAnimal = {
            name: name.trim(),
            image: image.trim(),
            votes: 0
        };
        
        try {
            // Try to add to server first
            const response = await fetch(`${this.apiBase}/characters`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newAnimal)
            });
            
            if (!response.ok) {
                throw new Error('Failed to add animal to server');
            }
            
            const addedAnimal = await response.json();
            
            // Add to local list
            this.animals.push(addedAnimal);
            this.renderAnimalList();
            
            // Reset form
            this.elements.addAnimalForm.reset();
            
            alert('Animal added successfully!');
            
        } catch (error) {
            console.error('Error adding animal:', error);
            
            // Add locally even if server fails
            newAnimal.id = Date.now(); // Generate a temporary ID
            this.animals.push(newAnimal);
            this.renderAnimalList();
            this.elements.addAnimalForm.reset();
            
            alert('Animal added locally! (Server unavailable)');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FidacutiesApp();
});