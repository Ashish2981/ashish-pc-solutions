/**
 * Default configuration and service catalog for Ashish PC Solutions & Services.
 * Tip: When you update prices or services in the website's Admin Panel ("Manage Charges"),
 * click "Download services-data.js" and replace this file to publish your new prices globally.
 */
window.DEFAULT_SITE_CONFIG = {
  brand: {
    title: "ASHISH PC SOLUTIONS & SERVICES",
    shortName: "Ashish PC Solutions",
    ownerName: "Ashish",
    badge: "ONLINE PC SOFTWARE & OPTIMIZATION HUB",
    tagline:
      "Fast, Safe & Trusted Online PC Support — Windows Update, Driver Solutions, Windows Reset, PC Boost & Gaming FPS Optimization.",
    whatsappNumber: "919876543210",
    phoneDisplay: "+91 98765 43210",
    email: "ashishpcservices@example.com",
    workingHours: "Mon – Sun | 9:00 AM – 11:00 PM IST",
    remoteTools: "AnyDesk • UltraViewer • TeamViewer",
    currencySymbol: "₹",
    adminPin: "1234"
  },
  services: [
    {
      id: "win-update",
      name: "Online Windows Update & Repair",
      category: "Windows & OS",
      price: 199,
      oldPrice: 349,
      duration: "25–40 Mins",
      popular: true,
      active: true,
      icon: "🔄",
      description:
        "Complete Windows 10/11 update setup, stuck update errors fix (0x8007... / KB failures), security patches, and Windows Update service repair."
    },
    {
      id: "driver-solution",
      name: "Complete Driver Solutions",
      category: "Drivers & Hardware",
      price: 249,
      oldPrice: 399,
      duration: "20–35 Mins",
      popular: true,
      active: true,
      icon: "🧩",
      description:
        "Clean GPU (NVIDIA / AMD / Intel) DDU installation, Audio, Wi-Fi, Bluetooth, Chipset & Motherboard drivers with stability check."
    },
    {
      id: "win-reset",
      name: "Windows Reset & Fresh Setup",
      category: "Windows & OS",
      price: 399,
      oldPrice: 599,
      duration: "45–75 Mins",
      popular: false,
      active: true,
      icon: "🪟",
      description:
        "Clean Windows 10/11 Reset or fresh configuration, essential runtime libraries (DirectX, VC++), bloatware removal, and initial setup."
    },
    {
      id: "pc-boost",
      name: "PC Boost & Deep Optimization",
      category: "Performance & Boost",
      price: 299,
      oldPrice: 499,
      duration: "25–35 Mins",
      popular: true,
      active: true,
      icon: "⚡",
      description:
        "Deep temp & shader cache cleaning, startup cleanup, RAM/CPU tuning, Ultimate Performance power plan, and lag/stutter reduction."
    },
    {
      id: "fps-boost",
      name: "Gaming & Emulator FPS Boost",
      category: "Performance & Boost",
      price: 349,
      oldPrice: 549,
      duration: "30–40 Mins",
      popular: true,
      active: true,
      icon: "🎮",
      description:
        "High-FPS tuning for PC games & emulators (BlueStacks / MSI App Player), GPU High-Performance config, HAGS & latency optimization."
    },
    {
      id: "software-fix",
      name: "Software, DLL & Crash Troubleshoot",
      category: "Troubleshooting",
      price: 199,
      oldPrice: 299,
      duration: "20–30 Mins",
      popular: false,
      active: true,
      icon: "🛠️",
      description:
        "Fix missing DLL errors, app launch crashes, .NET / Visual C++ issues, BSOD diagnostics, and slow boot troubleshooting."
    },
    {
      id: "mic-audio",
      name: "Mic Booster & Audio Setup",
      category: "Performance & Boost",
      price: 149,
      oldPrice: 249,
      duration: "15–20 Mins",
      popular: false,
      active: true,
      icon: "🎙️",
      description:
        "Fix low microphone volume, configure audio drivers, boost mic clarity for gaming/Discord/streaming without distortion."
    },
    {
      id: "malware-clean",
      name: "Virus, Adware & Browser Cleanup",
      category: "Troubleshooting",
      price: 249,
      oldPrice: 399,
      duration: "25–40 Mins",
      popular: false,
      active: true,
      icon: "🛡️",
      description:
        "Remove stubborn pop-ups, adware, unwanted startup extensions, malicious scheduled tasks, and harden Windows Defender."
    }
  ]
};
