// client/src/animations/variants.js
// Reusable animation variants for Framer Motion

// Page transition variants
export const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.4,
        when: "beforeChildren",
        staggerChildren: 0.1
      } 
    },
    exit: { 
      opacity: 0, 
      y: -20, 
      transition: { 
        duration: 0.3,
        when: "afterChildren",
        staggerChildren: 0.05,
        staggerDirection: -1
      } 
    }
  };
  
  // Container variants with staggered children
  export const containerVariants = {
    initial: { opacity: 0 },
    animate: { 
      opacity: 1, 
      transition: { 
        duration: 0.3,
        when: "beforeChildren",
        staggerChildren: 0.1
      } 
    },
    exit: { 
      opacity: 0, 
      transition: { 
        duration: 0.2,
        when: "afterChildren",
        staggerChildren: 0.05,
        staggerDirection: -1
      } 
    }
  };
  
  // Child item variants
  export const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring", 
        stiffness: 300, 
        damping: 24 
      } 
    },
    exit: { 
      opacity: 0, 
      y: 20, 
      transition: { 
        duration: 0.2 
      } 
    },
    hover: {
      y: -5,
      scale: 1.03,
      transition: { 
        type: "spring", 
        stiffness: 300, 
        damping: 10 
      }
    },
    tap: { 
      scale: 0.98,
      transition: { 
        type: "spring", 
        stiffness: 500, 
        damping: 10 
      }
    }
  };
  
  // Modal/drawer variants
  export const modalVariants = {
    initial: { opacity: 0, scale: 0.9 },
    animate: { 
      opacity: 1, 
      scale: 1, 
      transition: { 
        type: "spring", 
        stiffness: 300, 
        damping: 25 
      } 
    },
    exit: { 
      opacity: 0, 
      scale: 0.9, 
      transition: { 
        duration: 0.2 
      } 
    }
  };
  
  export const drawerVariants = {
    initial: { x: '100%' },
    animate: { 
      x: 0, 
      transition: { 
        type: "spring", 
        stiffness: 300, 
        damping: 30 
      } 
    },
    exit: { 
      x: '100%', 
      transition: { 
        type: "spring", 
        stiffness: 400, 
        damping: 35 
      } 
    }
  };
  
  // Fade variants
  export const fadeVariants = {
    initial: { opacity: 0 },
    animate: { 
      opacity: 1, 
      transition: { 
        duration: 0.3 
      } 
    },
    exit: { 
      opacity: 0, 
      transition: { 
        duration: 0.2 
      } 
    }
  };
  
  // Button animation variants
  export const buttonVariants = {
    initial: { opacity: 0, scale: 0.9 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: { 
        duration: 0.2 
      } 
    },
    hover: { 
      scale: 1.05,
      transition: { 
        type: "spring", 
        stiffness: 400, 
        damping: 10 
      } 
    },
    tap: { 
      scale: 0.95,
      transition: { 
        type: "spring", 
        stiffness: 500, 
        damping: 10 
      } 
    },
    disabled: {
      opacity: 0.7
    }
  };
  
  // List item variants
  export const listItemVariants = {
    initial: { opacity: 0, x: -20 },
    animate: { 
      opacity: 1, 
      x: 0, 
      transition: { 
        type: "spring", 
        stiffness: 300, 
        damping: 24 
      } 
    },
    exit: { 
      opacity: 0, 
      x: -20, 
      transition: { 
        duration: 0.2 
      } 
    },
    hover: {
      backgroundColor: "rgba(249, 250, 251, 1)",
      transition: { 
        duration: 0.2 
      }
    }
  };
  
  // Loading animation variants
  export const loadingVariants = {
    animate: {
      rotate: 360,
      transition: {
        repeat: Infinity,
        duration: 1,
        ease: "linear"
      }
    }
  };
  
  // Notification toast variants
  export const toastVariants = {
    initial: { opacity: 0, y: 50, scale: 0.9 },
    animate: { 
      opacity: 1, 
      y: 0, 
      scale: 1, 
      transition: { 
        type: "spring", 
        stiffness: 400, 
        damping: 15 
      } 
    },
    exit: { 
      opacity: 0, 
      y: 20, 
      scale: 0.9, 
      transition: { 
        duration: 0.2 
      } 
    }
  };
  
  // Pizza spinning animation for loading screens
  export const pizzaSpinVariants = {
    animate: {
      rotate: 360,
      transition: {
        repeat: Infinity,
        duration: 1.5,
        ease: "linear"
      }
    }
  };
  
  // Micro-interactions
  export const microInteractions = {
    pulse: {
      scale: [1, 1.05, 1],
      transition: {
        duration: 0.3,
        times: [0, 0.5, 1]
      }
    },
    wiggle: {
      rotate: [0, -3, 3, -3, 0],
      transition: {
        duration: 0.5,
        times: [0, 0.25, 0.5, 0.75, 1]
      }
    },
    bounce: {
      y: [0, -10, 0],
      transition: {
        duration: 0.5,
        times: [0, 0.5, 1]
      }
    }
  };
  
  // Cart item animation variants
  export const cartItemVariants = {
    initial: { opacity: 0, height: 0, overflow: 'hidden' },
    animate: { 
      opacity: 1, 
      height: 'auto', 
      transition: { 
        height: {
          type: "spring", 
          stiffness: 300, 
          damping: 24
        },
        opacity: {
          duration: 0.2,
          delay: 0.1
        }
      } 
    },
    exit: { 
      opacity: 0, 
      height: 0, 
      transition: { 
        height: {
          duration: 0.2
        },
        opacity: {
          duration: 0.1
        }
      } 
    }
  };
  
  // Dropdown menu variants
  export const dropdownVariants = {
    initial: { opacity: 0, y: -10, scale: 0.95 },
    animate: { 
      opacity: 1, 
      y: 0, 
      scale: 1, 
      transition: { 
        type: "spring", 
        stiffness: 400, 
        damping: 25 
      } 
    },
    exit: { 
      opacity: 0, 
      y: -10, 
      scale: 0.95, 
      transition: { 
        duration: 0.2 
      } 
    }
  };