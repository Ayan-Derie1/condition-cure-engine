document.addEventListener('DOMContentLoaded', function () {
  // Navigation links
  const navLinks = document.querySelectorAll('.nav-links a, .feature-card button, .quick-links a');

  navLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const pageId = this.getAttribute('data-page');
      if (pageId) switchPage(pageId);
    });
  });

  // Symptom checker
  const assessBtn = document.getElementById('assessBtn');
  if (assessBtn) {
    assessBtn.addEventListener('click', function () {
      const ageValue = document.getElementById('ageInput').value;
      const selectedSymptoms = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => cb.value);

      const age = parseInt(ageValue, 10);

if (!ageValue || Number.isNaN(age) || age < 1 || age > 120 || selectedSymptoms.length === 0) {
  showResult("⚠️ Please enter a valid age between 1 and 120 and select at least one symptom.");
  return;
}

const assessment = assessSymptoms(age, selectedSymptoms);
showResult(assessment);
    });
  }

  // Chat button
  const chatBtn = document.querySelector('.chat-btn');
  if (chatBtn) {
    chatBtn.addEventListener('click', function () {
      alert("Chat feature coming soon! For now, please email: K2332363@kingston.ac.uk");
    });
  }

  // Download summary button
  document.getElementById("downloadBtn")?.addEventListener("click", function () {
    const text = document.getElementById("resultText").textContent;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "symptom-summary.txt";
    a.click();

    URL.revokeObjectURL(url);
  });

  // Initialize video modal
  createVideoModal();
  
  // Keyboard escape to close video
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeVideoModal();
    }
  });

  // Initialize conditions page if it exists
  if (document.getElementById('conditions')) {
    // Small delay to ensure DOM is fully loaded
    setTimeout(initConditionsPage, 200);
  }
});

// ============ PAGE SWITCHING ============
function switchPage(pageId) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));

  const targetPage = document.getElementById(pageId);
  if (targetPage) targetPage.classList.add('active');

  document.querySelectorAll('.nav-links a, .quick-links a').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-page') === pageId) link.classList.add('active');
  });

  // Close video if open when switching pages
  closeVideoModal();

  // Initialize page-specific features
  if (pageId === 'videos') {
    setTimeout(initVideoCards, 100);
  }
  
  if (pageId === 'conditions') {
    setTimeout(initConditionsPage, 100);
  }

  window.scrollTo(0, 0);
}

// ============ SYMPTOM ASSESSMENT ============
function assessSymptoms(age, symptoms) {
  const mildSymptoms = [
    "Headache",
    "Mild fever",
    "Cough",
    "Sore throat",
    "Runny nose",
    "Fatigue",
    "Nausea"
  ];

  const moderateSymptoms = [
    "Dizziness",
    "Vomiting",
    "Diarrhoea",
    "Abdominal pain",
    "Persistent fever",
    "Worsening headache"
  ];

  const urgentSymptoms = [
    "Chest pain",
    "Shortness of breath",
    "Coughing up blood",
    "Seizure",
    "Severe sudden abdominal pain"
  ];

  const selectedMild = symptoms.filter(s => mildSymptoms.includes(s));
  const selectedModerate = symptoms.filter(s => moderateSymptoms.includes(s));
  const selectedUrgent = symptoms.filter(s => urgentSymptoms.includes(s));

  let explanation = "";
  let triage = "";
  let advice = "";

  // 🚨 VERY YOUNG CHILD HARD STOP (NEW)
  if (age <= 2 && selectedUrgent.length > 0) {
    alert("🚨 EMERGENCY: A very young child has dangerous symptoms.\n\nCall 999 immediately.");

    return "🚨 EMERGENCY – CALL 999 IMMEDIATELY\n\nA child under 2 has reported dangerous symptoms. Immediate medical attention is required.";
  }

  // 🚨 CHILD SAFETY
  if (age < 10 && selectedUrgent.length > 0) {
    explanation =
      "A child under 10 has reported urgent symptoms. Children can deteriorate quickly, so immediate medical attention is required.";

    triage = "🚨 EMERGENCY – CALL 999 IMMEDIATELY";

    advice =
      "Please seek emergency medical care immediately.";
  }

  else if (age < 10 && selectedModerate.length > 0) {
    explanation =
      "A child under 10 has reported moderate symptoms. These should be reviewed promptly to ensure safety.";

    triage = "⚠️ URGENT – CONTACT GP / NHS 111";

    advice =
      "Please contact NHS 111 or your GP as soon as possible.";
  }

  // 🚨 NORMAL URGENT
  else if (selectedUrgent.length > 0) {
    explanation =
      "Urgent symptoms were selected. These may indicate a serious condition.";

    triage = "🚨 EMERGENCY – CALL 999";

    advice =
      "Seek immediate emergency medical care.";
  }

  // 🩺 MODERATE
  else if (selectedModerate.length > 0) {
    explanation =
      "These symptoms may require medical review.";

    triage = "⚠️ GP / NHS 111 ADVISED";

    advice =
      "Contact your GP or NHS 111.";
  }

  // ✅ MILD
  else if (selectedMild.length > 0) {
    explanation =
      "These symptoms are usually mild.";

    triage = "✅ SELF-CARE";

    advice =
      "Rest, stay hydrated, and monitor symptoms.";
  }

  // ⚠️ FALLBACK
  else {
    explanation =
      "Unable to determine severity.";

    triage = "⚠️ SEEK ADVICE";

    advice =
      "Contact NHS 111 if unsure.";
  }

  let result = "SYMPTOM ASSESSMENT SUMMARY\n\n";
  result += "Age: " + age + "\n\n";

  result += "Selected symptoms:\n";
  symptoms.forEach(s => result += "• " + s + "\n");

  result += "\nExplanation:\n" + explanation + "\n\n";
  result += "Recommendation:\n" + triage + "\n\n";
  result += "Advice:\n" + advice + "\n";

  return result;
}

function showResult(text) {
  const resultContainer = document.getElementById('resultContainer');
  const resultText = document.getElementById('resultText');

  resultText.textContent = text;
  resultContainer.style.display = 'block';
  resultContainer.scrollIntoView({ behavior: 'smooth' });
}

// ============ VIDEO PLAYER FUNCTIONS ============

// YouTube video player function
function openVideo(videoId) {
  let modal = document.getElementById('videoModal');
  const player = document.getElementById('videoPlayer');
  
  if (!modal || !player) {
    createVideoModal();
    modal = document.getElementById('videoModal');
  }
  
  // Construct YouTube embed URL with parameters for better experience
  player.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=1&enablejsapi=1`;
  
  modal.style.display = 'block';
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

// Alternative function if you have full URLs
function openVideo_Custom(videoUrl) {
  let modal = document.getElementById('videoModal');
  const player = document.getElementById('videoPlayer');
  
  if (!modal || !player) {
    createVideoModal();
    modal = document.getElementById('videoModal');
  }
  
  // Extract video ID if it's a full YouTube URL
  let videoId = videoUrl;
  if (videoUrl.includes('youtube.com/watch?v=')) {
    videoId = videoUrl.split('v=')[1].split('&')[0];
  } else if (videoUrl.includes('youtu.be/')) {
    videoId = videoUrl.split('youtu.be/')[1].split('?')[0];
  } else if (videoUrl.includes('youtube.com/embed/')) {
    videoId = videoUrl.split('embed/')[1].split('?')[0];
  }
  
  player.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=1`;
  
  modal.style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
  const modal = document.getElementById('videoModal');
  const player = document.getElementById('videoPlayer');
  
  if (player) player.src = ''; // Stop video
  if (modal) modal.style.display = 'none';
  document.body.style.overflow = 'auto'; // Restore scrolling
}

// Create video modal dynamically if it doesn't exist
function createVideoModal() {
  // Check if modal already exists
  if (document.getElementById('videoModal')) return;
  
  const modalHTML = `
    <div id="videoModal" class="video-modal">
      <div class="video-modal-content">
        <span class="video-close" onclick="closeVideoModal()">&times;</span>
        <iframe id="videoPlayer" width="100%" height="100%" src="" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  
  // Add click outside to close
  setTimeout(() => {
    const modal = document.getElementById('videoModal');
    if (modal) {
      modal.addEventListener('click', function(e) {
        if (e.target === modal) {
          closeVideoModal();
        }
      });
    }
  }, 100);
}

// Initialize video cards when videos page is loaded
function initVideoCards() {
  const videoCards = document.querySelectorAll('.video-card');
  videoCards.forEach(card => {
    card.style.cursor = 'pointer';
    // Ensure card has pointer cursor
    if (!card.getAttribute('onclick')) {
      console.warn('Video card missing onclick attribute');
    }
  });
}

// ============ CONDITIONS PAGE FUNCTIONS ============

// Initialize conditions page with search and filter
function initConditionsPage() {
  console.log('Initializing conditions page...');
  
  const searchInput = document.getElementById('conditionSearch');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const conditionCards = document.querySelectorAll('.condition-card-enhanced');

  if (searchInput) {
    // Remove any existing listeners to prevent duplicates
    const newSearchInput = searchInput.cloneNode(true);
    searchInput.parentNode.replaceChild(newSearchInput, searchInput);
    
    newSearchInput.addEventListener('input', function() {
      const searchTerm = this.value.toLowerCase();
      
      conditionCards.forEach(card => {
        const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
        const desc = card.querySelector('.condition-desc')?.textContent.toLowerCase() || '';
        
        if (title.includes(searchTerm) || desc.includes(searchTerm)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  filterButtons.forEach(btn => {
    // Remove any existing listeners
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    
    newBtn.addEventListener('click', function() {
      // Remove active class from all buttons
      filterButtons.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      const filter = this.getAttribute('data-filter');
      
      conditionCards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// Show condition details from NHS website
function showConditionDetails(condition) {
  // NHS information pages for different conditions
  const nhsLinks = {
    'cold': 'https://www.nhs.uk/conditions/common-cold/',
    'flu': 'https://www.nhs.uk/conditions/flu/',
    'allergies': 'https://www.nhs.uk/conditions/allergies/',
    'allergy': 'https://www.nhs.uk/conditions/allergies/',
    'headache': 'https://www.nhs.uk/conditions/headaches/',
    'sore-throat': 'https://www.nhs.uk/conditions/sore-throat/',
    'cough': 'https://www.nhs.uk/conditions/cough/',
    'hayfever': 'https://www.nhs.uk/conditions/hay-fever/',
    'asthma': 'https://www.nhs.uk/conditions/asthma/',
    'eczema': 'https://www.nhs.uk/conditions/atopic-eczema/'
  };
  
  // Convert condition to lowercase for matching
  const conditionKey = condition.toLowerCase();
  
  // Get the link for the condition, or use a default search
  const link = nhsLinks[conditionKey] || `https://www.nhs.uk/search/?q=${encodeURIComponent(condition)}`;
  
  // Open in a new tab
  window.open(link, '_blank');
}

// Auto-initialize conditions page if already visible
if (document.getElementById('conditions') && document.getElementById('conditions').classList.contains('active')) {
  setTimeout(initConditionsPage, 200);
}