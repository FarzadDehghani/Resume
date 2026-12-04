document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('show');
      });
    });
  }

  // Smooth scrolling and active state for navigation
  const sections = document.querySelectorAll('.content-section');
  const navItems = document.querySelectorAll('.nav-links a:not(.resume-btn)');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (pageYOffset >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });

    navItems.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // Feature: Download entire web page as HTML resume
  function downloadPageAsResume() {
    const htmlContent = document.documentElement.outerHTML;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Farzad_Dehghani_Resume_Portfolio.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const downloadBtn1 = document.getElementById('downloadResumeBtn');
  const downloadBtn2 = document.getElementById('downloadResumeBtn2');

  if (downloadBtn1) downloadBtn1.addEventListener('click', downloadPageAsResume);
  if (downloadBtn2) downloadBtn2.addEventListener('click', downloadPageAsResume);

  // Simple Contact Form Handler
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('senderName');
      if (nameInput && nameInput.value.trim() !== '') {
        formFeedback.textContent = 'Thank you! Your message has been sent successfully.';
        contactForm.reset();
        setTimeout(() => {
          formFeedback.textContent = '';
        }, 5000);
      }
    });
  }
});
