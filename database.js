// database.js - LocalStorage Database Layer for BMSIT&M Alumni Network

const DEFAULT_USERS = [
  // STUDENTS
  {
    id: "ananya_stud",
    role: "student",
    name: "Ananya Sharma",
    email: "ananya@bmsit.in",
    department: "CSE",
    batch: "3rd Year",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    skills: ["Python", "JavaScript", "SQL", "TensorFlow"],
    interests: ["Artificial Intelligence", "Machine Learning", "Data Science", "Software Development"],
    goals: "Job / Employment",
    domains: ["Artificial Intelligence", "Machine Learning", "Data Science"],
    surveyCompleted: true,
    savedAlumni: ["suhas_alum"],
    bio: "Passionate Computer Science student focused on learning Machine Learning, Data Science, and software development. Looking for alumni mentors to guide my career path."
  },
  {
    id: "sudarshan_stud",
    role: "student",
    name: "Sudarshan Bhat",
    email: "sudarshan@bmsit.in",
    department: "CSBS",
    batch: "2nd Semester",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    skills: ["Python", "C++", "Excel"],
    interests: ["Artificial Intelligence", "Core Engineering"],
    goals: "Higher Studies",
    domains: ["Artificial Intelligence"],
    surveyCompleted: true,
    savedAlumni: [],
    bio: "First-year CSBS student at BMSIT&M. Eager to explore computational algorithms and business applications."
  },
  {
    id: "deepanshu_stud",
    role: "student",
    name: "Deepanshu Yadav",
    email: "deepanshu@bmsit.in",
    department: "CSBS",
    batch: "2nd Semester",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    skills: ["Java", "JavaScript", "HTML"],
    interests: ["Software Development", "Web Development"],
    goals: "Job / Employment",
    domains: ["Software Development"],
    surveyCompleted: false,
    savedAlumni: [],
    bio: "CSBS student interested in full-stack web development and software engineering. Guided by Prof. Uday Prasad PK."
  },
  {
    id: "rishabh_stud",
    role: "student",
    name: "Rishabh Porwal",
    email: "rishabh@bmsit.in",
    department: "CSBS",
    batch: "2nd Semester",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150",
    skills: ["C++", "SQL", "Docker"],
    interests: ["Cyber Security", "Cloud Computing"],
    goals: "Job / Employment",
    domains: ["Cyber Security"],
    surveyCompleted: false,
    savedAlumni: [],
    bio: "Interested in networks, systems, and security."
  },
  {
    id: "sameer_stud",
    role: "student",
    name: "Syed Sameer",
    email: "sameer@bmsit.in",
    department: "CSBS",
    batch: "2nd Semester",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
    skills: ["Python", "JavaScript", "Power BI"],
    interests: ["Data Science", "Product Management"],
    goals: "Entrepreneurship",
    domains: ["Data Science"],
    surveyCompleted: false,
    savedAlumni: [],
    bio: "Exploring business analytics, product strategy, and start-up ideas."
  },
  {
    id: "skanda_stud",
    role: "student",
    name: "Skanda H",
    email: "skanda@bmsit.in",
    department: "CSBS",
    batch: "2nd Semester",
    avatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?w=150",
    skills: ["C++", "Java", "Linux"],
    interests: ["Software Development", "Electronics & IoT"],
    goals: "Not Sure Yet",
    domains: ["Software Development"],
    surveyCompleted: false,
    savedAlumni: [],
    bio: "Learning systems programming and firmware design."
  },

  // ALUMNI
  {
    id: "suhas_alum",
    role: "alumni",
    name: "Suhas Reddy",
    usn: "1BY15CS098",
    phone: "9876543210",
    email: "suhas.reddy@gmail.com",
    department: "CSE",
    batch: "2019",
    company: "Google",
    title: "Data Scientist",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
    skills: ["AI/ML", "Data Science", "Python"],
    domains: ["Artificial Intelligence", "Machine Learning", "Data Science"],
    location: "Bengaluru, India",
    availability: "Open to Mentor",
    bio: "Currently working as a Data Scientist at Google, Bengaluru. BMSIT CSE Alumnus (Class of 2019). I specialize in big data, machine learning pipelines, and predictive analytics. Happy to guide juniors in building solid career paths in AI/ML.",
    workDetails: "As a Data Scientist at Google, I work on production ML pipelines, training recommender systems, and large-scale data modeling using Python, TensorFlow, and GCP. I spend my time building data models, running SQL analytics, and collaborating with cross-functional software teams.",
    verified: true
  },
  {
    id: "pooja_alum",
    role: "alumni",
    name: "Pooja N",
    usn: "1BY16CS112",
    phone: "9876543211",
    email: "pooja.n@outlook.com",
    department: "CSE",
    batch: "2020",
    company: "Microsoft",
    title: "Software Engineer",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    skills: ["Web Development", "System Design", "JavaScript"],
    domains: ["Software Development", "Web Development"],
    location: "Hyderabad, India",
    availability: "Open to Mentor",
    bio: "Software Engineer at Microsoft IDC, Hyderabad. Graduated from BMSIT in 2020. Core focus on distributed backend services, cloud architecture, and web performance optimization.",
    workDetails: "As a Software Engineer at Microsoft, I write backend microservices and develop cloud features for enterprise web applications on Azure. I work primarily with C#, .NET Core, TypeScript, and React to build high-scale distributed systems.",
    verified: true
  },
  {
    id: "karthik_alum",
    role: "alumni",
    name: "Karthik B",
    usn: "1BY14IS043",
    phone: "9876543212",
    email: "karthik.b@amazon.com",
    department: "ISE",
    batch: "2018",
    company: "Amazon",
    title: "Product Manager",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
    skills: ["Product Mgmt", "Analytics", "Leadership"],
    domains: ["Product Management"],
    location: "Bengaluru, India",
    availability: "Open to Mentor",
    bio: "Product Manager at Amazon India. Focus on customer experience, product roadmap design, and SQL analytics. BMSIT ISE Class of 2018. Open to reviewing resumes and advising on PM roles.",
    workDetails: "As a Product Manager at Amazon, I define roadmap specs, write PRDs, and guide UX designers and engineers to implement consumer checkout features. I use SQL and Excel data to analyze customer drop-offs and prioritize features.",
    verified: true
  },
  {
    id: "divya_alum",
    role: "alumni",
    name: "Divya T",
    usn: "1BY15IS021",
    phone: "9876543213",
    email: "divya.t@deloitte.com",
    department: "ISE",
    batch: "2019",
    company: "Deloitte",
    title: "Data Analyst",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
    skills: ["Data Analytics", "SQL", "Excel"],
    domains: ["Data Science"],
    location: "Chennai, India",
    availability: "Open to Mentor",
    bio: "Data Analyst at Deloitte, Chennai. BMSIT 2019 Batch. Skilled in data visualization, tableau dashboarding, ETL pipelines, and business intelligence consulting.",
    workDetails: "As a Data Analyst at Deloitte, I consult for corporate clients. I design ETL pipelines to clean business datasets and construct interactive dashboards in Tableau and Power BI to help executives make data-driven decisions.",
    verified: true
  },
  {
    id: "rohith_alum",
    role: "alumni",
    name: "Rohith Kumar",
    usn: "1BY17EC082",
    phone: "9876543214",
    email: "rohith.kumar@amazon.com",
    department: "ECE",
    batch: "2021",
    company: "AWS",
    title: "Cloud Engineer",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    skills: ["Cloud Computing", "DevOps", "AWS"],
    domains: ["Cloud Computing"],
    location: "Pune, India",
    availability: "Open to Mentor",
    bio: "Cloud Support Engineer at AWS. BMSIT ECE Alumnus (2021). Passionate about serverless architectures, Kubernetes, CI/CD pipelines, and infrastructure as code.",
    workDetails: "As a Cloud Engineer at AWS, I design secure cloud infrastructure, deploy Kubernetes container networks, and implement automated DevOps CI/CD pipelines using Terraform and AWS CloudFormation.",
    verified: true
  },
  {
    id: "ananya_alum",
    role: "alumni",
    name: "Ananya Sharma",
    usn: "1BY16CB002",
    phone: "9876543215",
    email: "ananya.s@infosys.com",
    department: "CSBS",
    batch: "2020",
    company: "Infosys",
    title: "UI/UX Designer",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150",
    skills: ["UI/UX Design", "Figma", "Design Thinking"],
    domains: ["Product Management", "Software Development"],
    location: "Bengaluru, India",
    availability: "Open to Mentor",
    bio: "Lead UI/UX Designer at Infosys, Bengaluru. One of the early graduates of the CSBS branch (Class of 2020). Passionate about design thinking, visual systems, wireframing, and user research.",
    workDetails: "As a UI/UX Designer at Infosys, I execute user interviews, construct Figma wireframes and high-fidelity prototypes, and build visual systems that frontend software engineers use to build clean interfaces.",
    verified: true
  },
  // Pending verification alumni
  {
    id: "rahul_pending",
    role: "alumni",
    name: "Rahul Kumar",
    usn: "1BY14CS077",
    phone: "9123456780",
    email: "rahul.k@google.com",
    department: "CSE",
    batch: "2018",
    company: "Google",
    title: "Site Reliability Engineer",
    avatar: "https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=150",
    skills: ["Linux", "Python", "Kubernetes"],
    domains: ["Cloud Computing"],
    location: "Bengaluru, India",
    availability: "Open to Mentor",
    bio: "SRE at Google. Graduate of CSE 2018. Experienced in reliability engineering, Python scripting, and system admin tools.",
    verified: false,
    appliedDate: "May 16, 2025"
  },
  {
    id: "sneha_pending",
    role: "alumni",
    name: "Sneha R",
    usn: "1BY15IS089",
    phone: "9123456781",
    email: "sneha.r@accenture.com",
    department: "ISE",
    batch: "2019",
    company: "Accenture",
    title: "Technology Analyst",
    avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=150",
    skills: ["Java", "Salesforce", "Cloud Solutions"],
    domains: ["Software Development"],
    location: "Bengaluru, India",
    availability: "Open to Mentor",
    bio: "Technology consultant at Accenture. Graduated in 2019.",
    verified: false,
    appliedDate: "May 15, 2025"
  }
];

const DEFAULT_REQUESTS = [
  { id: "req_1", senderId: "ananya_stud", receiverId: "suhas_alum", status: "accepted" },
  { id: "req_2", senderId: "ananya_stud", receiverId: "pooja_alum", status: "accepted" },
  { id: "req_3", senderId: "ananya_stud", receiverId: "karthik_alum", status: "pending" },
  { id: "req_4", senderId: "sudarshan_stud", receiverId: "suhas_alum", status: "pending" }
];

const DEFAULT_MESSAGES = [
  // Thread with Suhas Reddy
  { id: "msg_1", senderId: "suhas_alum", receiverId: "ananya_stud", text: "Hi Ananya! 👋 I saw you're interested in Data Science and ML. How can I help you?", timestamp: "2026-07-24T10:28:00Z" },
  { id: "msg_2", senderId: "ananya_stud", receiverId: "suhas_alum", text: "Hi Suhas! Yes, I'm trying to build a strong foundation in ML. Do you have any roadmap or resources you'd recommend?", timestamp: "2026-07-24T10:29:00Z" },
  { id: "msg_3", senderId: "suhas_alum", receiverId: "ananya_stud", text: "Absolutely! I've shared a roadmap doc and some beginner-friendly resources that really helped me.", timestamp: "2026-07-24T10:30:00Z" },
  { id: "msg_4", senderId: "suhas_alum", receiverId: "ananya_stud", fileAttachment: { name: "ML_Roadmap_2025.pdf", size: "1.2 MB", type: "PDF" }, timestamp: "2026-07-24T10:30:15Z" },
  { id: "msg_5", senderId: "suhas_alum", receiverId: "ananya_stud", text: "Let me know if you need help with anything else!", timestamp: "2026-07-24T10:30:30Z" },
  { id: "msg_6", senderId: "ananya_stud", receiverId: "suhas_alum", text: "This is super helpful! Thank you so much 🙌", timestamp: "2026-07-24T10:31:00Z" },
  { id: "msg_7", senderId: "suhas_alum", receiverId: "ananya_stud", text: "Anytime! Happy to help. 😊", timestamp: "2026-07-24T10:31:30Z" },

  // Thread with Pooja N
  { id: "msg_8", senderId: "pooja_alum", receiverId: "ananya_stud", text: "Hi Ananya, thanks for connecting! Looking forward to helping you with web dev and systems architecture.", timestamp: "2026-07-24T09:45:00Z" }
];

const DEFAULT_POSTS = [
  {
    id: "job_1",
    title: "Software Engineer",
    company: "Infosys",
    logo: "https://logo.clearbit.com/infosys.com",
    location: "Bengaluru, India",
    type: "Full Time",
    experience: "2-4 Yrs",
    skills: ["Java", "Spring Boot", "SQL", "REST API"],
    postedBy: "ananya_alum",
    postedDate: "2h ago",
    appliedCount: 15,
    description: "Infosys is looking for software engineers with strong backend Java capabilities to join our enterprise solutions team."
  },
  {
    id: "job_2",
    title: "SDE Intern",
    company: "Amazon",
    logo: "https://logo.clearbit.com/amazon.com",
    location: "Bengaluru, India",
    type: "Internship",
    experience: "0-1 Yr",
    skills: ["Java", "DSA", "System Design", "OOPs"],
    postedBy: "karthik_alum",
    postedDate: "1d ago",
    appliedCount: 52,
    description: "Amazon India is hiring software engineering interns. Candidates should have a strong command of Data Structures, Algorithms, and Object-Oriented Principles."
  },
  {
    id: "job_3",
    title: "Data Analyst",
    company: "Microsoft",
    logo: "https://logo.clearbit.com/microsoft.com",
    location: "Hyderabad, India",
    type: "Full Time",
    experience: "1-3 Yrs",
    skills: ["Excel", "SQL", "Power BI", "Python"],
    postedBy: "pooja_alum",
    postedDate: "2d ago",
    appliedCount: 38,
    description: "Microsoft's cloud analytics team is seeking a Data Analyst to create business intelligence reports, run query optimizations, and present business insights."
  },
  {
    id: "job_4",
    title: "Business Analyst",
    company: "Deloitte",
    logo: "https://logo.clearbit.com/deloitte.com",
    location: "Bengaluru, India",
    type: "Full Time",
    experience: "2-5 Yrs",
    skills: ["Excel", "SQL", "Tableau", "Communication"],
    postedBy: "divya_alum",
    postedDate: "3d ago",
    appliedCount: 22,
    description: "Deloitte is looking for analytical consultants who can bridge the gap between business leaders and technical engineering teams. Strong Tableau skills required."
  },
  {
    id: "job_5",
    title: "Assistant System Engineer",
    company: "TCS",
    logo: "https://logo.clearbit.com/tcs.com",
    location: "Kochi, India",
    type: "Full Time",
    experience: "0-2 Yrs",
    skills: ["Java", "SQL", "Linux", "Data Structures"],
    postedBy: "rohith_alum",
    postedDate: "3d ago",
    appliedCount: 64,
    description: "TCS entry-level software engineer role. Solid fundamentals in SQL queries, command-line Linux administration, and general programming languages."
  }
];

const DEFAULT_EVENTS = [
  { id: "event_1", title: "Alumni Mentorship Meet", date: "May 25, 2025", time: "11:00 AM", category: "Mentorship" },
  { id: "event_2", title: "AI & Future of Tech Talk", date: "May 30, 2025", time: "04:00 PM", category: "Seminar" },
  { id: "event_3", title: "Career Guidance Session", date: "June 5, 2025", time: "02:00 PM", category: "Workshop" }
];

const DEFAULT_ACTIVITY = [
  { id: "act_1", text: "New alumni Rahul Sharma verified", time: "2 mins ago" },
  { id: "act_2", text: "Job posted: Frontend Developer at Swiggy", time: "15 minutes ago" },
  { id: "act_3", text: "Student Ananya P registered", time: "30 minutes ago" },
  { id: "act_4", text: "Report resolved for user ID #U4821", time: "1 hour ago" }
];

// Helper to initialize and retrieve database
class LocalDatabase {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem("agy_users")) {
      localStorage.setItem("agy_users", JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem("agy_requests")) {
      localStorage.setItem("agy_requests", JSON.stringify(DEFAULT_REQUESTS));
    }
    if (!localStorage.getItem("agy_messages")) {
      localStorage.setItem("agy_messages", JSON.stringify(DEFAULT_MESSAGES));
    }
    if (!localStorage.getItem("agy_posts")) {
      localStorage.setItem("agy_posts", JSON.stringify(DEFAULT_POSTS));
    }
    if (!localStorage.getItem("agy_events")) {
      localStorage.setItem("agy_events", JSON.stringify(DEFAULT_EVENTS));
    }
    if (!localStorage.getItem("agy_activity")) {
      localStorage.setItem("agy_activity", JSON.stringify(DEFAULT_ACTIVITY));
    }
    // Track active session (can be initialized to guest/landing)
    if (!sessionStorage.getItem("agy_active_user")) {
      sessionStorage.setItem("agy_active_user", JSON.stringify(null));
    }
  }

  // Getters
  getUsers() {
    return JSON.parse(localStorage.getItem("agy_users"));
  }

  getRequests() {
    return JSON.parse(localStorage.getItem("agy_requests"));
  }

  getMessages() {
    return JSON.parse(localStorage.getItem("agy_messages"));
  }

  getPosts() {
    return JSON.parse(localStorage.getItem("agy_posts"));
  }

  getEvents() {
    return JSON.parse(localStorage.getItem("agy_events"));
  }

  getActivity() {
    return JSON.parse(localStorage.getItem("agy_activity"));
  }

  // Setters/Updaters
  saveUsers(users) {
    localStorage.setItem("agy_users", JSON.stringify(users));
  }

  saveRequests(requests) {
    localStorage.setItem("agy_requests", JSON.stringify(requests));
  }

  saveMessages(messages) {
    localStorage.setItem("agy_messages", JSON.stringify(messages));
  }

  savePosts(posts) {
    localStorage.setItem("agy_posts", JSON.stringify(posts));
  }

  saveActivity(activity) {
    localStorage.setItem("agy_activity", JSON.stringify(activity));
  }

  // Active Session Manager
  getActiveUser() {
    return JSON.parse(sessionStorage.getItem("agy_active_user"));
  }

  setActiveUser(user) {
    sessionStorage.setItem("agy_active_user", JSON.stringify(user));
  }

  // Business Logic Methods
  sendRequest(senderId, receiverId) {
    const requests = this.getRequests();
    // Check if duplicate exists
    const exists = requests.find(r => r.senderId === senderId && r.receiverId === receiverId);
    if (exists) return exists;

    const newReq = {
      id: "req_" + Date.now(),
      senderId,
      receiverId,
      status: "pending"
    };
    requests.push(newReq);
    this.saveRequests(requests);
    
    // Log platform activity
    const sender = this.getUsers().find(u => u.id === senderId);
    const receiver = this.getUsers().find(u => u.id === receiverId);
    this.addActivity(`${sender.name} sent a mentorship request to ${receiver.name}`);
    
    return newReq;
  }

  updateRequestStatus(requestId, status) {
    const requests = this.getRequests();
    const req = requests.find(r => r.id === requestId);
    if (req) {
      req.status = status;
      this.saveRequests(requests);

      // Log activity
      const sender = this.getUsers().find(u => u.id === req.senderId);
      const receiver = this.getUsers().find(u => u.id === req.receiverId);
      this.addActivity(`${receiver.name} ${status}ed ${sender.name}'s request`);
    }
  }

  sendMessage(senderId, receiverId, text, fileAttachment = null) {
    const messages = this.getMessages();
    const newMsg = {
      id: "msg_" + Date.now(),
      senderId,
      receiverId,
      text,
      fileAttachment,
      timestamp: new Date().toISOString()
    };
    messages.push(newMsg);
    this.saveMessages(messages);
    return newMsg;
  }

  addPost(postData) {
    const posts = this.getPosts();
    const newPost = {
      id: "job_" + Date.now(),
      appliedCount: 0,
      postedDate: "Just now",
      ...postData
    };
    posts.unshift(newPost);
    this.savePosts(posts);
    
    const user = this.getUsers().find(u => u.id === postData.postedBy);
    this.addActivity(`${user.name} posted a new opportunity: ${postData.title} at ${postData.company}`);
    return newPost;
  }

  addActivity(text) {
    const acts = this.getActivity();
    acts.unshift({
      id: "act_" + Date.now(),
      text,
      time: "Just now"
    });
    // Cap at 15 items
    this.saveActivity(acts.slice(0, 15));
  }

  saveSurvey(userId, surveyData) {
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
      user.interests = surveyData.interests;
      user.skills = surveyData.skills;
      user.goals = surveyData.goals;
      user.domains = surveyData.domains;
      user.surveyCompleted = true;
      this.saveUsers(users);
      
      // Update active session user if matching
      const active = this.getActiveUser();
      if (active && active.id === userId) {
        this.setActiveUser(user);
      }
    }
  }

  toggleSaveAlumni(studentId, alumniId) {
    const users = this.getUsers();
    const student = users.find(u => u.id === studentId);
    if (student) {
      if (!student.savedAlumni) student.savedAlumni = [];
      const idx = student.savedAlumni.indexOf(alumniId);
      if (idx > -1) {
        student.savedAlumni.splice(idx, 1);
      } else {
        student.savedAlumni.push(alumniId);
      }
      this.saveUsers(users);
      
      const active = this.getActiveUser();
      if (active && active.id === studentId) {
        this.setActiveUser(student);
      }
    }
  }
}

const db = new LocalDatabase();
window.db = db; // Export to global scope for app.js
