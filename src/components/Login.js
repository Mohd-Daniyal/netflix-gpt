import React from "react";
import Header from "./Header";
import checkValiddata from "../utils/validate";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "../utils/firebase";
import { useDispatch } from "react-redux";
import { addUser } from "../utils/userSlice";
import { USER_AVATAR } from "../utils/constants";
import { BG_IMAGE_URL } from "../utils/constants";

const Login = () => {
  const [isSignInForm, setIsSignInForm] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState(null);
  const dispatch = useDispatch();

  const name = React.useRef(null);
  const email = React.useRef(null);
  const password = React.useRef(null);

  const handleButtonClick = () => {
    //validate the form data and then redirect to the browse page
    const msg = checkValiddata(
      email.current.value,
      password.current.value,
      isSignInForm ? undefined : name.current.value,
    );
    setErrorMsg(msg);
    if (msg) return;

    if (!isSignInForm) {
      createUserWithEmailAndPassword(
        auth,
        email.current.value,
        password.current.value,
      )
        .then((userCredential) => {
          // User is successfully created and signed in
          const user = userCredential.user;
          updateProfile(user, {
            displayName: name.current.value,
            photoURL: USER_AVATAR,
          })
            .then(() => {
              const { uid, email, displayName, photoURL } = auth.currentUser;
              dispatch(
                addUser({
                  uid: uid,
                  email: email,
                  displayName: displayName,
                  photoURL: photoURL,
                }),
              );
            })
            .catch((error) => {
              setErrorMsg(`Error updating profile: ${error.message}`);
            });
          console.log(user);
          // Redirect to the browse page
        })
        .catch((error) => {
          const errorCode = error.code;
          const errorMessage = error.message;
          setErrorMsg(errorCode + " - " + errorMessage);
        });
    } else {
      signInWithEmailAndPassword(
        auth,
        email.current.value,
        password.current.value,
      )
        .then((userCredential) => {
          // Signed in successfully
          const user = userCredential.user;
          console.log("User signed in successfully:", user.uid);
        })
        .catch((error) => {
          const errorCode = error.code;
          const errorMessage = error.message;
          setErrorMsg(`Error [${errorCode}]: ${errorMessage}`);
        });
    }
  };

  const toggleSignInForm = () => {
    setIsSignInForm(!isSignInForm);
  };

  const inputClass =
    "w-full rounded border border-gray-600 bg-gray-800/70 px-4 py-3 text-white placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#E50914]";

  return (
    <div className="relative min-h-screen w-full">
      <Header />

      {/* Background image + dark overlay */}
      <div className="fixed inset-0 z-0">
        <img
          className="h-full w-full object-cover"
          src={BG_IMAGE_URL}
          alt="Netflix Background"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-black/80" />
      </div>

      {/* Centering wrapper */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 pb-10 pt-24">
        <form
          className="flex w-full max-w-md flex-col gap-4 rounded-lg bg-black/75 p-6 text-white shadow-2xl sm:p-10 md:p-12"
          onSubmit={(e) => e.preventDefault()}
        >
          <h1 className="mb-2 text-2xl font-bold sm:text-3xl">
            {isSignInForm ? "Sign In" : "Sign Up"}
          </h1>

          {!isSignInForm && (
            <input
              ref={name}
              type="text"
              placeholder="Full Name"
              aria-label="Full Name"
              autoComplete="name"
              className={inputClass}
            />
          )}

          <input
            ref={email}
            type="email"
            placeholder="Email"
            aria-label="Email"
            autoComplete="email"
            className={inputClass}
          />

          <input
            ref={password}
            type="password"
            placeholder="Password"
            aria-label="Password"
            autoComplete={isSignInForm ? "current-password" : "new-password"}
            className={inputClass}
          />

          {errorMsg && (
            <p role="alert" className="text-sm text-[#E50914]">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            onClick={handleButtonClick}
            className="mt-2 w-full rounded bg-[#E50914] py-3 font-semibold text-white transition-colors hover:bg-[#F40612] focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            {isSignInForm ? "Sign In" : "Sign Up"}
          </button>

          <p className="mt-2 text-sm text-gray-400">
            {isSignInForm ? "New to Netflix?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={toggleSignInForm}
              className="font-medium text-white hover:underline"
            >
              {isSignInForm ? "Sign up now" : "Sign in now"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
