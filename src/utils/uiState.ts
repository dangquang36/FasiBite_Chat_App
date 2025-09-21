/**
 * Utility functions for managing UI state after post operations
 */

export const resetUIState = () => {
    // Close any open dropdowns or popovers
    const activeDropdowns = document.querySelectorAll('[data-state="open"]');
    activeDropdowns.forEach(element => {
        element.setAttribute('data-state', 'closed');
    });

    // Close any open modals or dialogs
    const openModals = document.querySelectorAll('[role="dialog"][data-state="open"]');
    openModals.forEach(modal => {
        modal.setAttribute('data-state', 'closed');
    });

    // Restore body scroll
    document.body.style.overflow = 'unset';
    document.body.style.pointerEvents = 'auto';

    // Remove any overlay backgrounds
    const overlays = document.querySelectorAll('[data-radix-portal] [data-state="open"]');
    overlays.forEach(overlay => {
        overlay.setAttribute('data-state', 'closed');
    });

    // Clear any focus traps
    const focusTraps = document.querySelectorAll('[data-focus-trap]');
    focusTraps.forEach(trap => {
        trap.removeAttribute('data-focus-trap');
    });
};

export const forceCloseAllModals = () => {
    // Force close all radix dialogs
    const radixDialogs = document.querySelectorAll('[data-radix-dialog-content]');
    radixDialogs.forEach(dialog => {
        const parent = dialog.parentElement;
        if (parent) {
            parent.style.display = 'none';
        }
    });

    // Force close all radix dropdown menus
    const radixDropdowns = document.querySelectorAll('[data-radix-dropdown-content]');
    radixDropdowns.forEach(dropdown => {
        const parent = dropdown.parentElement;
        if (parent) {
            parent.style.display = 'none';
        }
    });

    resetUIState();
};

export const ensureNormalUIState = async () => {
    // First attempt gentle closure
    resetUIState();
    
    // Wait a bit for animations
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Force closure if needed
    forceCloseAllModals();
    
    // Final wait to ensure DOM is stable
    await new Promise(resolve => setTimeout(resolve, 50));
};