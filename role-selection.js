// Handle role selection
function selectRole(role) {
    // Store the selected role in sessionStorage
    sessionStorage.setItem('selectedRole', role);
    
    // Add a visual feedback before redirecting
    event.currentTarget.style.transform = 'scale(0.95)';
    
    // Redirect to login page after a short delay
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 200);
}

// Add keyboard navigation support
document.addEventListener('DOMContentLoaded', function() {
    const roleCards = document.querySelectorAll('.role-card');
    
    roleCards.forEach((card, index) => {
        // Make cards keyboard accessible
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        
        // Add keyboard support (Enter or Space)
        card.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });
});
