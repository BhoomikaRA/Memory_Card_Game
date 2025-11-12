  document.addEventListener('DOMContentLoaded', () => {
            // Game elements
            const gameBoard = document.getElementById('game-board');
            const movesCount = document.getElementById('moves-count');
            const timerElement = document.getElementById('timer');
            const turnCount = document.getElementById('turn-count');
            const newGameButton = document.getElementById('new-game');
            const startGameButton = document.getElementById('start-game');
            const gameModeSelect = document.getElementById('game-mode');
            const difficultySelect = document.getElementById('difficulty');
            const playerCountSelect = document.getElementById('player-count');
            const playersSetup = document.getElementById('players-setup');
            const playersStatus = document.getElementById('players-status');
            const gameMessage = document.getElementById('game-message');
            const congratulations = document.getElementById('congratulations');
            const finalMoves = document.getElementById('final-moves');
            const finalTime = document.getElementById('final-time');
            const winnerMessage = document.getElementById('winner-message');
            const playAgainButton = document.getElementById('play-again');
            const onlineSetup = document.getElementById('online-setup');
            const gameLinkInput = document.getElementById('game-link');
            const copyLinkButton = document.getElementById('copy-link');
            const playerList = document.getElementById('player-list');
            const toast = document.getElementById('toast');

            // Game state variables
            let cards = [];
            let flippedCards = [];
            let moves = 0;
            let matchedPairs = 0;
            let timer = 0;
            let timerInterval;
            let gameStarted = false;
            let totalPairs = 0;
            let currentPlayerIndex = 0;
            let players = [];
            let computerPlayers = [];
            let gameMode = 'single';
            let computerThinking = false;
            let computerMemory = {};
            let gameId = null;
            let isHost = false;
            let connectedPlayers = [];

            // Difficulty settings
            const difficultySettings = {
                easy: { rows: 4, cols: 4, computerDelay: 1000 },
                medium: { rows: 4, cols: 5, computerDelay: 800 },
                hard: { rows: 6, cols: 6, computerDelay: 600 }
            };

            // Card symbols (emojis for simplicity)
            const cardSymbols = ['🍎', '🍌', '🍒', '🍇', '🍊', '🍓', '🍑', '🍍', '🥭', '🍉', '🍐', '🥝', '🍋', '🥥', '🫐', '🍈', '🥑', '🌶️'];

            // Initialize player setup based on selections
            function setupPlayers() {
                playersSetup.innerHTML = '';
                players = [];
                
                const playerCount = parseInt(playerCountSelect.value);
                gameMode = gameModeSelect.value;
                
                // Show/hide online setup based on game mode
                if (gameMode === 'online') {
                    onlineSetup.classList.add('active');
                    setupOnlineGame();
                } else {
                    onlineSetup.classList.remove('active');
                }
                
                // Create player inputs
                for (let i = 0; i < playerCount; i++) {
                    const playerInput = document.createElement('div');
                    playerInput.className = 'player-input';
                    
                    const label = document.createElement('label');
                    label.textContent = `Player ${i+1} Name:`;
                    
                    const input = document.createElement('input');
                    input.type = 'text';
                    input.value = `Player ${i+1}`;
                    input.id = `player-${i}-name`;
                    
                    playerInput.appendChild(label);
                    playerInput.appendChild(input);
                    playersSetup.appendChild(playerInput);
                    
                    // Add player to players array
                    players.push({
                        id: i,
                        name: input.value,
                        score: 0,
                        type: 'human'
                    });
                }
                
                // Add computer player if in VS Computer mode
                if (gameMode === 'vs-computer' && playerCount > 1) {
                    players[players.length - 1].name = 'Computer';
                    players[players.length - 1].type = 'computer';
                    
                    // Update the input for computer player
                    const computerInput = document.getElementById(`player-${players.length-1}-name`);
                    computerInput.value = 'Computer';
                    computerInput.disabled = true;
                }
                
                updatePlayersStatus();
            }

            // Setup online multiplayer game
            function setupOnlineGame() {
                // Check if we're joining an existing game or creating a new one
                const urlParams = new URLSearchParams(window.location.search);
                const joinGameId = urlParams.get('game');
                
                if (joinGameId) {
                    // Joining an existing game
                    gameId = joinGameId;
                    isHost = false;
                    joinOnlineGame(joinGameId);
                } else {
                    // Creating a new game
                    gameId = generateGameId();
                    isHost = true;
                    createOnlineGame();
                }
                
                // Update game link
                const gameUrl = `${window.location.origin}${window.location.pathname}?game=${gameId}`;
                gameLinkInput.value = gameUrl;
                
                // Add host to connected players
                if (isHost) {
                    addConnectedPlayer('You (Host)', true);
                }
            }

            // Generate a unique game ID
            function generateGameId() {
                return Math.random().toString(36).substring(2, 10).toUpperCase();
            }

            // Create a new online game
            function createOnlineGame() {
                // In a real implementation, this would connect to a server
                // For this demo, we'll simulate the behavior
                gameMessage.textContent = 'Game created! Share the link with friends.';
                
                // Simulate players joining
                setTimeout(() => {
                    addConnectedPlayer('Friend 1', true);
                }, 2000);
                
                setTimeout(() => {
                    addConnectedPlayer('Friend 2', true);
                }, 4000);
            }

            // Join an existing online game
            function joinOnlineGame(gameId) {
                // In a real implementation, this would connect to a server
                // For this demo, we'll simulate the behavior
                gameMessage.textContent = `Joining game ${gameId}...`;
                
                // Simulate connection
                setTimeout(() => {
                    gameMessage.textContent = 'Connected to game! Waiting for host to start...';
                    addConnectedPlayer('You', true);
                    addConnectedPlayer('Host', true);
                    addConnectedPlayer('Friend 1', true);
                }, 1500);
            }

            // Add a player to the connected players list
            function addConnectedPlayer(name, connected) {
                const playerElement = document.createElement('div');
                playerElement.className = `player-status ${connected ? 'connected' : ''}`;
                
                const statusIndicator = document.createElement('div');
                statusIndicator.className = `status-indicator ${connected ? 'connected' : ''}`;
                
                const playerName = document.createElement('span');
                playerName.textContent = name;
                
                playerElement.appendChild(statusIndicator);
                playerElement.appendChild(playerName);
                playerList.appendChild(playerElement);
                
                connectedPlayers.push({ name, connected });
            }

            // Update player status display
            function updatePlayersStatus() {
                playersStatus.innerHTML = '';
                
                players.forEach((player, index) => {
                    const playerElement = document.createElement('div');
                    playerElement.className = `player ${index === currentPlayerIndex ? 'active' : ''}`;
                    playerElement.id = `player-${player.id}`;
                    
                    const playerName = document.createElement('div');
                    playerName.className = 'player-name';
                    playerName.textContent = player.name;
                    
                    const playerScore = document.createElement('div');
                    playerScore.className = 'player-score';
                    playerScore.textContent = player.score;
                    
                    const playerType = document.createElement('div');
                    playerType.className = 'player-type';
                    playerType.textContent = player.type === 'computer' ? 'Computer' : 'Human';
                    
                    playerElement.appendChild(playerName);
                    playerElement.appendChild(playerScore);
                    playerElement.appendChild(playerType);
                    
                    playersStatus.appendChild(playerElement);
                });
            }

            // Initialize the game
            function initGame() {
                const difficulty = difficultySelect.value;
                const { rows, cols } = difficultySettings[difficulty];
                
                // Calculate total pairs
                totalPairs = (rows * cols) / 2;
                matchedPairs = 0;
                
                // Clear the game board
                gameBoard.innerHTML = '';
                
                // Update grid layout
                gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
                
                // Create card pairs
                const symbols = cardSymbols.slice(0, totalPairs);
                const cardValues = [...symbols, ...symbols];
                
                // Shuffle the cards
                shuffleArray(cardValues);
                
                // Create card elements
                cards = cardValues.map((symbol, index) => {
                    const card = document.createElement('div');
                    card.className = 'card';
                    card.dataset.symbol = symbol;
                    card.dataset.index = index;
                    
                    const cardFront = document.createElement('div');
                    cardFront.className = 'card-front';
                    cardFront.textContent = symbol;
                    
                    const cardBack = document.createElement('div');
                    cardBack.className = 'card-back';
                    
                    card.appendChild(cardFront);
                    card.appendChild(cardBack);
                    
                    card.addEventListener('click', () => flipCard(card));
                    
                    gameBoard.appendChild(card);
                    return card;
                });
                
                // Reset game state
                moves = 0;
                movesCount.textContent = moves;
                timer = 0;
                timerElement.textContent = timer;
                turnCount.textContent = '1';
                flippedCards = [];
                gameStarted = false;
                currentPlayerIndex = 0;
                computerMemory = {};
                
                // Reset player scores
                players.forEach(player => player.score = 0);
                updatePlayersStatus();
                
                // Stop any existing timer
                clearInterval(timerInterval);
                
                // Update game message
                if (gameMode === 'online') {
                    if (isHost) {
                        gameMessage.textContent = 'Game ready! Share the link and wait for players to join.';
                    } else {
                        gameMessage.textContent = 'Game ready! Waiting for host to start.';
                    }
                } else {
                    gameMessage.textContent = `Game ready! ${players[currentPlayerIndex].name}'s turn.`;
                }
                
                // Enable start game button
                startGameButton.disabled = false;
            }

            // Start the game
            function startGame() {
                // Update player names from inputs
                players.forEach((player, index) => {
                    const input = document.getElementById(`player-${index}-name`);
                    if (input) {
                        player.name = input.value || `Player ${index+1}`;
                    }
                });
                
                // Initialize computer players array
                computerPlayers = players.filter(player => player.type === 'computer');
                
                gameStarted = true;
                startGameButton.disabled = true;
                
                // Update game message
                gameMessage.textContent = `${players[currentPlayerIndex].name}'s turn.`;
                updatePlayersStatus();
                
                // If first player is computer, start computer turn
                if (players[currentPlayerIndex].type === 'computer') {
                    setTimeout(() => computerTurn(), 1000);
                }
            }

            // Shuffle array using Fisher-Yates algorithm
            function shuffleArray(array) {
                for (let i = array.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [array[i], array[j]] = [array[j], array[i]];
                }
                return array;
            }

            // Flip a card
            function flipCard(card) {
                // Don't allow flipping if:
                // - Game hasn't started
                // - Card is already flipped or matched
                // - Two cards are already flipped
                // - It's computer's turn
                if (!gameStarted || 
                    card.classList.contains('flipped') || 
                    card.classList.contains('matched') || 
                    flippedCards.length === 2 ||
                    players[currentPlayerIndex].type === 'computer' ||
                    computerThinking) {
                    return;
                }
                
                // Start the timer on first card flip
                if (moves === 0 && flippedCards.length === 0) {
                    startTimer();
                }
                
                // Flip the card
                card.classList.add('flipped');
                flippedCards.push(card);
                
                // If computer is playing, add to its memory
                if (computerPlayers.length > 0) {
                    computerMemory[card.dataset.index] = card.dataset.symbol;
                }
                
                // Check for match if two cards are flipped
                if (flippedCards.length === 2) {
                    moves++;
                    movesCount.textContent = moves;
                    
                    const [card1, card2] = flippedCards;
                    
                    if (card1.dataset.symbol === card2.dataset.symbol) {
                        // Match found
                        card1.classList.add('matched');
                        card2.classList.add('matched');
                        flippedCards = [];
                        matchedPairs++;
                        
                        // Award point to current player
                        players[currentPlayerIndex].score++;
                        updatePlayersStatus();
                        
                        // Check for game completion
                        if (matchedPairs === totalPairs) {
                            endGame();
                        } else {
                            // Player gets another turn for matching
                            gameMessage.textContent = `Match! ${players[currentPlayerIndex].name} gets another turn.`;
                            
                            // If current player is computer, continue computer turn
                            if (players[currentPlayerIndex].type === 'computer') {
                                setTimeout(() => computerTurn(), 800);
                            }
                        }
                    } else {
                        // No match - flip cards back after a delay and switch players
                        setTimeout(() => {
                            card1.classList.remove('flipped');
                            card2.classList.remove('flipped');
                            flippedCards = [];
                            
                            // Switch to next player
                            nextPlayer();
                        }, 1000);
                    }
                }
            }

            // Switch to next player
            function nextPlayer() {
                currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
                turnCount.textContent = parseInt(turnCount.textContent) + 1;
                updatePlayersStatus();
                
                gameMessage.textContent = `${players[currentPlayerIndex].name}'s turn.`;
                
                // If next player is computer, start computer turn
                if (players[currentPlayerIndex].type === 'computer') {
                    setTimeout(() => computerTurn(), 800);
                }
            }

            // Computer player's turn - FIXED VERSION
            function computerTurn() {
                if (!gameStarted || computerThinking) return;
                
                computerThinking = true;
                gameMessage.textContent = `${players[currentPlayerIndex].name} is thinking...`;
                
                const difficulty = difficultySelect.value;
                const { computerDelay } = difficultySettings[difficulty];
                
                setTimeout(() => {
                    // Get all unflipped, unmatched cards
                    const unflippedCards = cards.filter(card => 
                        !card.classList.contains('flipped') && 
                        !card.classList.contains('matched')
                    );
                    
                    if (unflippedCards.length === 0) {
                        computerThinking = false;
                        return;
                    }
                    
                    // Try to find a matching pair from memory
                    let firstCard = null;
                    let secondCard = null;
                    
                    // Look for a known pair in memory
                    const knownPairs = findKnownPairs();
                    if (knownPairs.length > 0) {
                        const pair = knownPairs[0];
                        firstCard = cards[pair[0]];
                        secondCard = cards[pair[1]];
                    } else {
                        // If no known pairs, flip a random card
                        shuffleArray(unflippedCards);
                        firstCard = unflippedCards[0];
                        
                        // Find a second card with different index
                        for (let i = 1; i < unflippedCards.length; i++) {
                            if (unflippedCards[i] !== firstCard) {
                                secondCard = unflippedCards[i];
                                break;
                            }
                        }
                    }
                    
                    // If we couldn't find two cards, end turn
                    if (!firstCard || !secondCard) {
                        computerThinking = false;
                        nextPlayer();
                        return;
                    }
                    
                    // Flip the first card
                    firstCard.classList.add('flipped');
                    flippedCards.push(firstCard);
                    
                    // Add to computer memory
                    computerMemory[firstCard.dataset.index] = firstCard.dataset.symbol;
                    
                    // Flip the second card after a delay
                    setTimeout(() => {
                        secondCard.classList.add('flipped');
                        flippedCards.push(secondCard);
                        
                        // Add to computer memory
                        computerMemory[secondCard.dataset.index] = secondCard.dataset.symbol;
                        
                        // Process the move after both cards are flipped
                        setTimeout(() => {
                            moves++;
                            movesCount.textContent = moves;
                            
                            if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
                                // Match found
                                firstCard.classList.add('matched');
                                secondCard.classList.add('matched');
                                flippedCards = [];
                                matchedPairs++;
                                
                                // Award point to computer player
                                players[currentPlayerIndex].score++;
                                updatePlayersStatus();
                                
                                // Check for game completion
                                if (matchedPairs === totalPairs) {
                                    computerThinking = false;
                                    endGame();
                                } else {
                                    // Computer gets another turn for matching
                                    gameMessage.textContent = `Match! ${players[currentPlayerIndex].name} gets another turn.`;
                                    
                                    // Continue computer turn - THIS IS THE FIX
                                    computerThinking = false;
                                    setTimeout(() => computerTurn(), 800);
                                }
                            } else {
                                // No match - flip cards back after a delay and switch players
                                setTimeout(() => {
                                    firstCard.classList.remove('flipped');
                                    secondCard.classList.remove('flipped');
                                    flippedCards = [];
                                    computerThinking = false;
                                    
                                    // Switch to next player
                                    nextPlayer();
                                }, 1000);
                            }
                        }, 500);
                    }, computerDelay);
                }, computerDelay);
            }

            // Find known pairs in computer memory
            function findKnownPairs() {
                const seenCards = {};
                const pairs = [];
                
                // Check all cards in computer memory
                Object.keys(computerMemory).forEach(index => {
                    const symbol = computerMemory[index];
                    const card = cards[index];
                    
                    // Only consider cards that are not matched and not currently flipped
                    if (!card.classList.contains('matched') && !card.classList.contains('flipped')) {
                        if (seenCards[symbol]) {
                            pairs.push([seenCards[symbol], parseInt(index)]);
                        } else {
                            seenCards[symbol] = parseInt(index);
                        }
                    }
                });
                
                return pairs;
            }

            // Start the game timer
            function startTimer() {
                clearInterval(timerInterval);
                timer = 0;
                timerElement.textContent = timer;
                
                timerInterval = setInterval(() => {
                    timer++;
                    timerElement.textContent = timer;
                }, 1000);
            }

            // Show toast notification
            function showToast(message) {
                toast.textContent = message;
                toast.classList.add('show');
                
                setTimeout(() => {
                    toast.classList.remove('show');
                }, 3000);
            }

            // End the game
            function endGame() {
                clearInterval(timerInterval);
                gameStarted = false;
                startGameButton.disabled = false;
                
                // Determine winner(s)
                let maxScore = 0;
                let winners = [];
                
                players.forEach(player => {
                    if (player.score > maxScore) {
                        maxScore = player.score;
                        winners = [player];
                    } else if (player.score === maxScore) {
                        winners.push(player);
                    }
                });
                
                // Show congratulations message
                finalMoves.textContent = moves;
                finalTime.textContent = timer;
                
                if (winners.length === 1) {
                    winnerMessage.textContent = `${winners[0].name} Wins!`;
                } else {
                    winnerMessage.textContent = "It's a Tie!";
                }
                
                congratulations.classList.remove('hidden');
            }

            // Event listeners
            startGameButton.addEventListener('click', startGame);
            newGameButton.addEventListener('click', initGame);
            playAgainButton.addEventListener('click', () => {
                congratulations.classList.add('hidden');
                initGame();
            });
            
            copyLinkButton.addEventListener('click', () => {
                gameLinkInput.select();
                document.execCommand('copy');
                showToast('Game link copied to clipboard!');
            });
            
            gameModeSelect.addEventListener('change', setupPlayers);
            playerCountSelect.addEventListener('change', setupPlayers);
            difficultySelect.addEventListener('change', initGame);

            // Initialize the game setup on page load
            setupPlayers();
            initGame();
        });