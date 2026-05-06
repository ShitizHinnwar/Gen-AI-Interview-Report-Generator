import React from 'react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import "../auth.form.scss";
import { useAuth} from "../hooks/useAuth.js";
import { useNavigate } from 'react-router'

const Login = () => {

    const { loading, handleLogin } = useAuth();
    const navigate = useNavigate()
    const [ email, setEmail ] = useState('');
    const [ password, setPassword ] = useState('');


    const handleSubmit = async (e) => {
        e.preventDefault();
        await handleLogin({ email, password });
        navigate('/');
    };

    if(loading){
        return (<main><h1>Loading......</h1></main>)
    }

    return (
        <main>
            <div className="form-container">
                <div className="form-header">
                    <h1>Welcome Back</h1>
                    <p>Please enter your details to sign in.</p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="input-group">
                        <label htmlFor="email">Email address</label>
                        <input
                            onChange={(e) => {
                                setEmail(e.target.value)
                            }}
                            type="email" id="email" name="email" placeholder="Enter email address" required />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            onChange={(e) => { setPassword(e.target.value) }}
                            type="password" id="password" name="password" placeholder="Enter password" required />
                    </div>

                    <button className="button primary-button" type="submit">Login</button>

                </form>

                <div className="auth-links">
                    Don't have an account? <Link to="/register">Register here</Link>
                </div>
            </div>
        </main>
    );
};

export default Login;