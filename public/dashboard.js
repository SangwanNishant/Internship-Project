// Dashboard functionality
let currentIntern = null;

// Navigation functions
function showSection(sectionName) {
    // Update navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Update sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionName + '-section').classList.add('active');
    
    // Load specific section data
    if (sectionName === 'leaderboard') {
        loadLeaderboard();
    }
}

function logout() {
    localStorage.removeItem('internId');
    window.location.href = '/';
}

// Load intern data
async function loadInternData() {
    const internId = localStorage.getItem('internId');
    
    if (!internId) {
        window.location.href = '/';
        return;
    }
    
    try {
        const response = await fetch(`/api/intern/${internId}`);
        const intern = await response.json();
        currentIntern = intern;
        
        updateDashboard(intern);
    } catch (error) {
        console.error('Error loading intern data:', error);
        // Use fallback data for demo
        const fallbackIntern = {
            name: 'Alex Johnson',
            email: 'alex.johnson@company.com',
            referralCode: 'alex2025',
            donationsRaised: 2450,
            joinDate: new Date().toISOString(),
            rewards: [
                { name: 'Welcome Badge', unlocked: true, threshold: 0 },
                { name: 'First $100', unlocked: true, threshold: 100 },
                { name: 'Rising Star', unlocked: true, threshold: 500 },
                { name: 'Top Performer', unlocked: true, threshold: 1000 },
                { name: 'Elite Fundraiser', unlocked: true, threshold: 2000 },
                { name: 'Legend Status', unlocked: false, threshold: 5000 }
            ]
        };
        currentIntern = fallbackIntern;
        updateDashboard(fallbackIntern);
    }
}

// Update dashboard with intern data
function updateDashboard(intern) {
    // Update basic info
    document.getElementById('intern-name').textContent = intern.name;
    document.getElementById('donations-raised').textContent = `$${intern.donationsRaised.toLocaleString()}`;
    document.getElementById('referral-code').textContent = intern.referralCode;
    
    // Format join date
    const joinDate = new Date(intern.joinDate);
    document.getElementById('join-date').textContent = joinDate.toLocaleDateString('en-US', { 
        month: 'short', 
        year: 'numeric' 
    });
    
    // Count unlocked rewards
    const unlockedCount = intern.rewards.filter(reward => reward.unlocked).length;
    document.getElementById('rewards-count').textContent = unlockedCount;
    
    // Update rewards grid
    updateRewardsGrid(intern.rewards);
    
    // Update progress bar
    updateProgressBar(intern.donationsRaised, intern.rewards);
}

// Update rewards grid
function updateRewardsGrid(rewards) {
    const rewardsGrid = document.getElementById('rewards-grid');
    rewardsGrid.innerHTML = '';
    
    const rewardIcons = {
        'Welcome Badge': '🎉',
        'First $100': '💯',
        'Rising Star': '⭐',
        'Top Performer': '🚀',
        'Elite Fundraiser': '💎',
        'Legend Status': '👑'
    };
    
    rewards.forEach(reward => {
        const rewardItem = document.createElement('div');
        rewardItem.className = `reward-item ${reward.unlocked ? 'unlocked' : 'locked'}`;
        
        rewardItem.innerHTML = `
            <div class="reward-icon">${rewardIcons[reward.name] || '🏆'}</div>
            <div class="reward-name">${reward.name}</div>
            <div class="reward-threshold">$${reward.threshold.toLocaleString()}</div>
        `;
        
        rewardsGrid.appendChild(rewardItem);
    });
}

// Update progress bar
function updateProgressBar(currentAmount, rewards) {
    const nextReward = rewards.find(reward => !reward.unlocked);
    
    if (nextReward) {
        const progressPercentage = Math.min((currentAmount / nextReward.threshold) * 100, 100);
        document.getElementById('progress-fill').style.width = `${progressPercentage}%`;
        document.getElementById('progress-amount').textContent = 
            `$${currentAmount.toLocaleString()} / $${nextReward.threshold.toLocaleString()}`;
        
        // Update the progress section title to show next reward name
        document.querySelector('.progress-info span:first-child').textContent = nextReward.name;
    } else {
        // All rewards unlocked
        document.getElementById('progress-fill').style.width = '100%';
        document.getElementById('progress-amount').textContent = 'All rewards unlocked!';
        document.querySelector('.progress-info span:first-child').textContent = 'Congratulations!';
    }
}

// Load leaderboard data
async function loadLeaderboard() {
    try {
        const response = await fetch('/api/leaderboard');
        const leaderboard = await response.json();
        
        updateLeaderboard(leaderboard);
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        // Use fallback data
        const fallbackLeaderboard = [
            { name: 'Sarah Chen', donationsRaised: 3200, referralCode: 'sarah2025' },
            { name: 'Alex Johnson', donationsRaised: 2450, referralCode: 'alex2025' },
            { name: 'Mike Rodriguez', donationsRaised: 1890, referralCode: 'mike2025' },
            { name: 'Emma Davis', donationsRaised: 1650, referralCode: 'emma2025' },
            { name: 'James Wilson', donationsRaised: 1420, referralCode: 'james2025' }
        ];
        updateLeaderboard(fallbackLeaderboard);
    }
}

// Update leaderboard display
function updateLeaderboard(leaderboard) {
    const leaderboardBody = document.getElementById('leaderboard-body');
    leaderboardBody.innerHTML = '';
    
    leaderboard.forEach((intern, index) => {
        const row = document.createElement('div');
        row.className = 'table-row';
        
        let rankClass = '';
        let rankDisplay = index + 1;
        
        if (index === 0) {
            rankClass = 'gold';
            rankDisplay = '🥇';
        } else if (index === 1) {
            rankClass = 'silver';
            rankDisplay = '🥈';
        } else if (index === 2) {
            rankClass = 'bronze';
            rankDisplay = '🥉';
        }
        
        // Highlight current user
        const isCurrentUser = currentIntern && intern.name === currentIntern.name;
        if (isCurrentUser) {
            row.style.background = 'linear-gradient(135deg, #eff6ff, #dbeafe)';
            row.style.border = '2px solid #2563eb';
        }
        
        row.innerHTML = `
            <span class="rank ${rankClass}">${rankDisplay}</span>
            <span>${intern.name}${isCurrentUser ? ' (You)' : ''}</span>
            <span class="amount">$${intern.donationsRaised.toLocaleString()}</span>
            <span class="referral-code">${intern.referralCode}</span>
        `;
        
        leaderboardBody.appendChild(row);
    });
}

// Add smooth scrolling and animations
function addAnimations() {
    // Animate stat cards on load
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('fade-in-up');
    });
    
    // Add hover effects to interactive elements
    document.querySelectorAll('.reward-item').forEach(item => {
        item.addEventListener('mouseenter', function() {
            if (this.classList.contains('unlocked')) {
                this.style.transform = 'scale(1.05) rotate(2deg)';
            }
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    });
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadInternData();
    addAnimations();
    
    // Set dashboard as default active section
    document.querySelector('.nav-btn').classList.add('active');
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    .fade-in-up {
        animation: fadeInUp 0.6s ease-out forwards;
        opacity: 0;
        transform: translateY(20px);
    }
    
    @keyframes fadeInUp {
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);