/**
 * CyberLab ASIR - Firebase Configuration & Local Simulation Layer
 * Replace the placeholders below with your own Firebase project config for production.
 * When placeholders are kept, the app automatically runs in Local Demo / Simulation Mode.
 */

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Check if keys are default placeholders or empty to run in Simulation/Demo Mode
const isPlaceholder = (config) => {
    return !config ||
           config.apiKey.includes("YOUR_API_KEY") ||
           config.apiKey === "";
};

if (isPlaceholder(firebaseConfig)) {
    console.info("CyberLab ASIR: Running in Firebase Simulation Mode (Demo Mode). Local persistent state will be used.");
    window.firebaseDemoMode = true;

    const simulatedAuth = {
        _listeners: [],
        _currentUser: null,

        onAuthStateChanged(callback) {
            this._listeners.push(callback);

            const storedSession = localStorage.getItem("cyberlab_auth_session");
            if (storedSession) {
                try {
                    this._currentUser = JSON.parse(storedSession);
                } catch (e) {
                    this._currentUser = null;
                }
            } else {
                this._currentUser = null;
            }

            setTimeout(() => {
                callback(this._currentUser);
            }, 100);

            return () => {
                this._listeners = this._listeners.filter(cb => cb !== callback);
            };
        },

        _triggerStateChange() {
            if (this._currentUser) {
                localStorage.setItem("cyberlab_auth_session", JSON.stringify(this._currentUser));
            } else {
                localStorage.removeItem("cyberlab_auth_session");
            }
            this._listeners.forEach(cb => cb(this._currentUser));
        },

        _attachUpdateProfile(userObj, emailNormalized) {
            return {
                ...userObj,
                updateProfile: (profileData) => {
                    return new Promise((res) => {
                        setTimeout(() => {
                            if (profileData.displayName) {
                                this._currentUser.displayName = profileData.displayName;
                                const registry = JSON.parse(localStorage.getItem("cyberlab_simulated_users") || "{}");
                                if (registry[emailNormalized]) {
                                    registry[emailNormalized].displayName = profileData.displayName;
                                    localStorage.setItem("cyberlab_simulated_users", JSON.stringify(registry));
                                }
                                this._triggerStateChange();
                            }
                            res();
                        }, 50);
                    });
                }
            };
        },

        createUserWithEmailAndPassword(email, password) {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    if (!email || !password) {
                        return reject(new Error("Email and password are required."));
                    }
                    if (password.length < 6) {
                        return reject(new Error("Password should be at least 6 characters."));
                    }

                    const users = JSON.parse(localStorage.getItem("cyberlab_simulated_users") || "{}");
                    const emailNormalized = email.toLowerCase().trim();

                    if (users[emailNormalized]) {
                        return reject(new Error("The email address is already in use by another account."));
                    }

                    const uid = "sim-uid-" + Math.random().toString(36).substring(2, 11);
                    const newUser = {
                        uid: uid,
                        email: emailNormalized,
                        displayName: emailNormalized.split("@")[0],
                        emailVerified: true
                    };

                    users[emailNormalized] = { ...newUser, password: password };
                    localStorage.setItem("cyberlab_simulated_users", JSON.stringify(users));

                    this._currentUser = this._attachUpdateProfile(newUser, emailNormalized);
                    this._triggerStateChange();
                    resolve({ user: this._currentUser });
                }, 300);
            });
        },

        signInWithEmailAndPassword(email, password) {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    if (!email || !password) {
                        return reject(new Error("Email and password are required."));
                    }

                    const users = JSON.parse(localStorage.getItem("cyberlab_simulated_users") || "{}");
                    const emailNormalized = email.toLowerCase().trim();
                    const existingUser = users[emailNormalized];

                    if (!existingUser || existingUser.password !== password) {
                        return reject(new Error("Invalid email or password. Try Demo Mode or Register first."));
                    }

                    const userSession = {
                        uid: existingUser.uid,
                        email: existingUser.email,
                        displayName: existingUser.displayName,
                        emailVerified: true
                    };

                    this._currentUser = this._attachUpdateProfile(userSession, emailNormalized);
                    this._triggerStateChange();
                    resolve({ user: this._currentUser });
                }, 300);
            });
        },

        signInDemoQuick() {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const emailNormalized = "demo.student@cyberlab.local";
                    const users = JSON.parse(localStorage.getItem("cyberlab_simulated_users") || "{}");

                    let demoUser = users[emailNormalized];
                    if (!demoUser) {
                        demoUser = {
                            uid: "demo-asir-student",
                            email: emailNormalized,
                            displayName: "Estudiante Demo ASIR",
                            emailVerified: true,
                            password: ""
                        };
                        users[emailNormalized] = demoUser;
                        localStorage.setItem("cyberlab_simulated_users", JSON.stringify(users));
                    }

                    this._currentUser = this._attachUpdateProfile({
                        uid: demoUser.uid,
                        email: demoUser.email,
                        displayName: demoUser.displayName,
                        emailVerified: true
                    }, emailNormalized);

                    this._triggerStateChange();
                    resolve({ user: this._currentUser });
                }, 200);
            });
        },

        signOut() {
            return new Promise((resolve) => {
                setTimeout(() => {
                    this._currentUser = null;
                    this._triggerStateChange();
                    resolve();
                }, 200);
            });
        },

        signInWithPopup() {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    const email = prompt("Demo Google Login - Introduce un correo de prueba:", "estudiante.asir@gmail.com");
                    if (!email) {
                        return reject(new Error("Popup closed by user."));
                    }
                    const emailNormalized = email.toLowerCase().trim();
                    const name = emailNormalized.split("@")[0];
                    const uid = "sim-google-uid-" + Math.random().toString(36).substring(2, 11);

                    const newUser = {
                        uid: uid,
                        email: emailNormalized,
                        displayName: name,
                        emailVerified: true
                    };

                    const users = JSON.parse(localStorage.getItem("cyberlab_simulated_users") || "{}");
                    if (!users[emailNormalized]) {
                        users[emailNormalized] = { ...newUser, password: "" };
                        localStorage.setItem("cyberlab_simulated_users", JSON.stringify(users));
                    } else {
                        newUser.displayName = users[emailNormalized].displayName || name;
                    }

                    this._currentUser = this._attachUpdateProfile(newUser, emailNormalized);
                    this._triggerStateChange();
                    resolve({ user: this._currentUser });
                }, 300);
            });
        },

        get currentUser() {
            return this._currentUser;
        }
    };

    const authFn = () => simulatedAuth;
    authFn.GoogleAuthProvider = function() {
        this.providerId = "google.com";
    };

    window.firebase = {
        initializeApp() {
            return { name: "[SimulatedApp]" };
        },
        auth: authFn
    };
} else {
    window.firebaseDemoMode = false;
    firebase.initializeApp(firebaseConfig);
}
