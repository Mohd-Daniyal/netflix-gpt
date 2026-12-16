const checkValiddata = (email, password, name) => {
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isPasswordValid = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password);

    if (name !== undefined && !/^[a-zA-Z\s]+$/.test(name.trim())) return "Name can only contain letters and spaces";
    if (!isEmailValid) return "Invalid email";
    if (!isPasswordValid) return "Password must be at least 8 characters long and contain at least one letter and one number";
    return null; // No errors
};

export default checkValiddata;