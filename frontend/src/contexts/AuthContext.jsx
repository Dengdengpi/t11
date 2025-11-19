import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

export const AuthProvider = ({ children }) => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setUser(null);
            return;
        }

        const fetchUser = async () => {
            try {
                const res = await fetch(`${BACKEND_URL}/user/me`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (!res.ok) {
                    localStorage.removeItem("token");
                    setUser(null);
                    return;
                }

                const data = await res.json();
                setUser(data.user);
            } catch (e) {
                setUser(null);
            }
        };

        fetchUser();
    }, []);

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
        navigate("/");
    };

    const login = async (username, password) => {
        try {
            const res = await fetch(`${BACKEND_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            if (!res.ok) {
                let message = "Login failed";
                try {
                    const err = await res.json();
                    if (err && err.message) {
                        message = err.message;
                    }
                } catch (e) {}
                return message;
            }

            const data = await res.json();
            const token = data.token;
            localStorage.setItem("token", token);

            try {
                const meRes = await fetch(`${BACKEND_URL}/user/me`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (meRes.ok) {
                    const meData = await meRes.json();
                    setUser(meData.user);
                } else {
                    setUser(null);
                }
            } catch (e) {
                setUser(null);
            }

            navigate("/profile");
            return "";
        } catch (e) {
            return "Network error";
        }
    };

    const register = async (userData) => {
        try {
            const res = await fetch(`${BACKEND_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            });

            if (!res.ok) {
                let message = "Registration failed";
                try {
                    const err = await res.json();
                    if (err && err.message) {
                        message = err.message;
                    }
                } catch (e) {}
                return message;
            }

            navigate("/success");
            return "";
        } catch (e) {
            return "Network error";
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
