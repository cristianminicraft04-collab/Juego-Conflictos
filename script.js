const enemies = [
    {
        name: "Duda Existencial",
        type: "Intrapersonal",
        typeId: "intrapersonal",
        maxHp: 100,
        hp: 100,
        sprite: "🤔",
        attackMsg: "¡La Duda Existencial te ataca con pensamientos confusos y estrés!"
    },
    {
        name: "Dúo Discutidor",
        type: "Interpersonal",
        typeId: "interpersonal",
        maxHp: 120,
        hp: 120,
        sprite: "🗣️",
        attackMsg: "¡El Dúo Discutidor lanza insultos y malentendidos directo hacia ti!"
    },
    {
        name: "Equipo Dividido",
        type: "Intragrupal",
        typeId: "intragrupal",
        maxHp: 150,
        hp: 150,
        sprite: "🌪️",
        attackMsg: "¡El Equipo Dividido no logra un consenso y el caos te hace daño severo!"
    },
    {
        name: "Guerra Corporativa",
        type: "Intergrupal",
        typeId: "intergrupal",
        maxHp: 200,
        hp: 200,
        sprite: "🏢",
        attackMsg: "¡Dos departamentos chocan violentamente! Recibes daño por la burocracia."
    }
];

const player = {
    name: "El Mediador",
    maxHp: 150,
    hp: 150,
};

let currentEnemyIndex = 0;
let isPlayerTurn = true;

// DOM Elements
const enemyNameEl = document.getElementById('enemy-name');
const enemyTypeEl = document.getElementById('enemy-type');
const enemySpriteEl = document.getElementById('enemy-sprite');
const enemyHpBar = document.getElementById('enemy-hp-bar');
const enemyHpText = document.getElementById('enemy-hp-text');

const playerSpriteEl = document.getElementById('player-sprite');
const playerHpBar = document.getElementById('player-hp-bar');
const playerHpText = document.getElementById('player-hp-text');

const dialogueBox = document.getElementById('dialogue-box');
const actionMenu = document.getElementById('action-menu');
const actionBtns = document.querySelectorAll('.action-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');

function initGame() {
    currentEnemyIndex = 0;
    player.hp = player.maxHp;
    updateHealthUI('player');
    loadEnemy();
    restartBtn.style.display = 'none';
}

function loadEnemy() {
    if (currentEnemyIndex >= enemies.length) {
        showDialogue("¡Felicidades! Has resuelto todos los niveles de conflicto y has restaurado la paz. 🎉🕊️");
        enemySpriteEl.textContent = "🏆";
        enemyNameEl.textContent = "Victoria";
        enemyTypeEl.style.display = 'none';
        actionMenu.style.display = 'none';
        restartBtn.style.display = 'block';
        return;
    }

    const enemy = enemies[currentEnemyIndex];
    enemy.hp = enemy.maxHp;
    
    enemyNameEl.textContent = enemy.name;
    enemyTypeEl.textContent = `Conflicto ${enemy.type}`;
    enemyTypeEl.style.display = 'inline-block';
    enemySpriteEl.textContent = enemy.sprite;
    enemySpriteEl.style.opacity = '1';
    
    updateHealthUI('enemy');
    
    showDialogue(`¡Un salvaje conflicto ${enemy.type} (${enemy.name}) apareció! ¿Qué técnica usarás?`);
    
    actionMenu.style.display = 'grid';
    nextBtn.style.display = 'none';
    isPlayerTurn = true;
    toggleActionButtons(false);
}

function updateHealthUI(target) {
    if (target === 'player') {
        const percent = Math.max(0, (player.hp / player.maxHp) * 100);
        playerHpBar.style.width = `${percent}%`;
        playerHpText.textContent = `${Math.max(0, player.hp)}/${player.maxHp}`;
        playerHpBar.style.backgroundColor = getHealthColor(percent);
    } else {
        const enemy = enemies[currentEnemyIndex];
        const percent = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
        enemyHpBar.style.width = `${percent}%`;
        enemyHpText.textContent = `${Math.max(0, enemy.hp)}/${enemy.maxHp}`;
        enemyHpBar.style.backgroundColor = getHealthColor(percent);
    }
}

function getHealthColor(percent) {
    if (percent > 50) return 'var(--hp-green)';
    if (percent > 20) return 'var(--hp-yellow)';
    return 'var(--hp-red)';
}

let timeoutIds = [];
function clearAllTimeouts() {
    timeoutIds.forEach(clearTimeout);
    timeoutIds = [];
}
function setSafeTimeout(callback, delay) {
    const id = setTimeout(callback, delay);
    timeoutIds.push(id);
    return id;
}

function showDialogue(text) {
    clearAllTimeouts();
    dialogueBox.innerHTML = '';
    let i = 0;
    function typeWriter() {
        if (i < text.length) {
            dialogueBox.innerHTML += text.charAt(i);
            i++;
            setSafeTimeout(typeWriter, 20);
        } else {
            dialogueBox.scrollTo(0, dialogueBox.scrollHeight);
        }
    }
    typeWriter();
}

function createDamagePopup(targetEl, damage, isCritical) {
    const popup = document.createElement('div');
    popup.classList.add('damage-popup');
    if (isCritical) popup.classList.add('critical');
    popup.textContent = `-${damage}`;
    
    const rect = targetEl.getBoundingClientRect();
    const containerRect = document.querySelector('.game-container').getBoundingClientRect();
    
    // Calculate random offset to avoid overlapping perfectly
    const offsetX = (Math.random() * 40) - 20;
    
    popup.style.left = `${rect.left - containerRect.left + (rect.width / 2) + offsetX}px`;
    popup.style.top = `${rect.top - containerRect.top + 20}px`;
    
    document.querySelector('.game-container').appendChild(popup);
    
    setTimeout(() => popup.remove(), 1000);
}

function playerAttack(actionType, actionName) {
    if (!isPlayerTurn) return;
    isPlayerTurn = false;
    toggleActionButtons(true);

    const enemy = enemies[currentEnemyIndex];
    let damage = 0;
    let isEffective = false;

    // Check effectiveness
    if (actionType === enemy.typeId) {
        damage = Math.floor(Math.random() * 20) + 50; // 50-70 damage (Critical)
        isEffective = true;
    } else {
        damage = Math.floor(Math.random() * 10) + 10; // 10-20 damage (Weak)
    }

    // Animación de ataque
    playerSpriteEl.classList.add('attack-anim-player');
    
    setTimeout(() => {
        playerSpriteEl.classList.remove('attack-anim-player');
        
        // Aplicar daño
        enemy.hp -= damage;
        createDamagePopup(enemySpriteEl, damage, isEffective);
        
        enemySpriteEl.classList.add('shake');
        setTimeout(() => enemySpriteEl.classList.remove('shake'), 500);

        updateHealthUI('enemy');

        if (isEffective) {
            showDialogue(`¡Has usado ${actionName}! ¡Es súper efectivo! Daño crítico infligido.`);
        } else {
            showDialogue(`Has usado ${actionName}. No es una buena estrategia para este caso...`);
        }

        setTimeout(() => {
            if (enemy.hp <= 0) {
                enemyDefeated();
            } else {
                enemyTurn();
            }
        }, 2500);

    }, 400); // Dar tiempo a la animación de llegar al enemigo
}

function enemyTurn() {
    const enemy = enemies[currentEnemyIndex];
    showDialogue(enemy.attackMsg);

    setTimeout(() => {
        enemySpriteEl.classList.add('attack-anim-enemy');
        
        setTimeout(() => {
            enemySpriteEl.classList.remove('attack-anim-enemy');
            
            // Daño del enemigo
            const damage = Math.floor(Math.random() * 15) + 15; // 15-30
            player.hp -= damage;
            
            createDamagePopup(playerSpriteEl, damage, false);
            playerSpriteEl.classList.add('shake');
            setTimeout(() => playerSpriteEl.classList.remove('shake'), 500);
            
            updateHealthUI('player');

            if (player.hp <= 0) {
                gameOver();
            } else {
                setTimeout(() => {
                    showDialogue("Es tu turno. Selecciona una estrategia de mediación.");
                    toggleActionButtons(false);
                    isPlayerTurn = true;
                }, 2000);
            }
        }, 400);
    }, 2000); // Tiempo para leer el diálogo del ataque enemigo
}

function enemyDefeated() {
    const enemy = enemies[currentEnemyIndex];
    showDialogue(`¡Has logrado mediar el ${enemy.name}! El conflicto se resolvió exitosamente.`);
    
    // Animación de derrota
    enemySpriteEl.style.transition = 'all 1s ease';
    enemySpriteEl.style.opacity = '0';
    enemySpriteEl.style.transform = 'translateY(50px)';
    
    setTimeout(() => {
        enemySpriteEl.style.transition = 'transform 0.2s ease, filter 0.2s ease';
        enemySpriteEl.style.transform = 'translateY(0)'; // Reset para el siguiente
        currentEnemyIndex++;
        actionMenu.style.display = 'none';
        nextBtn.style.display = 'block';
    }, 2500);
}

function gameOver() {
    showDialogue("¡Tus habilidades de mediación no fueron suficientes! El conflicto te superó.");
    actionMenu.style.display = 'none';
    restartBtn.style.display = 'block';
}

function toggleActionButtons(disabled) {
    actionBtns.forEach(btn => btn.disabled = disabled);
}

// Event Listeners
actionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const actionType = btn.dataset.action;
        // Obtener el texto del botón de manera limpia
        let actionName = "";
        btn.childNodes.forEach(node => {
            if(node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
                actionName += node.textContent.trim() + " ";
            }
        });
        playerAttack(actionType, actionName.trim() || btn.dataset.action);
    });
});

nextBtn.addEventListener('click', loadEnemy);
restartBtn.addEventListener('click', initGame);

// Iniciar Juego
initGame();
