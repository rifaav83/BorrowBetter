import { useState } from "react";

const labelClass = "text-[12px] font-bold text-[#393852]";

const inputClass =
  "min-h-[46px] w-full rounded-[11px] border border-[#e1deec] bg-white px-[15px] py-0 text-[16px] text-[#242342] outline-none [transition:border-color_0.2s_ease,box-shadow_0.2s_ease] placeholder:text-[#a2a2b8] hover:border-[#b8a6e9] focus:border-[#8767e2] focus:shadow-[0_0_0_4px_rgba(135,103,226,0.1)] md:min-h-[39px] md:text-[13px]";

const fieldClass = "flex flex-col gap-[9px] md:gap-[5px]";

const eyeButtonClass =
  "absolute right-[3px] top-1/2 grid h-[40px] w-[40px] -translate-y-1/2 place-items-center rounded-[9px] border-0 bg-transparent p-0 text-[#7861c9] [transition:background-color_0.2s_ease,color_0.2s_ease] hover:bg-[#f5f1ff] hover:text-[#5f47b5] active:bg-[#ece4ff] md:h-[33px] md:w-[33px]";

function EyeIcon({ open }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px] md:h-[16px] md:w-[16px]"
    >
      {open ? (
        <>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a17.4 17.4 0 0 1-3.2 4.1" />
          <path d="M6.6 6.6A17.6 17.6 0 0 0 2.5 12S6 18 12 18a9.6 9.6 0 0 0 4.2-.9" />
          <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </>
      )}
    </svg>
  );
}

  function Login({ onShowSignup, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      // Save the user's basic profile for the next screen
      localStorage.setItem(
        "borrowbetterUser",
        JSON.stringify(data.user)
      );

      onLoginSuccess(data.user);
    } catch (error) {
      setMessage(
        error.message || "Could not connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // Google login will be connected later
  const handleGoogleLogin = () => {
    setMessage(
      "Google Sign-In will be connected after we configure Google authentication."
    );
  };

  return (
    <main className="block min-h-dvh bg-white md:grid md:h-screen md:min-h-0 md:grid-cols-[minmax(360px,0.88fr)_minmax(520px,1.12fr)] md:overflow-hidden narrow:grid-cols-[minmax(300px,0.8fr)_minmax(450px,1.2fr)]">
      {/* Left visual section */}
      <section className="auth-visual-bg relative hidden min-h-screen flex-col justify-between overflow-hidden px-[clamp(30px,5.2vw,84px)] py-[48px] md:flex md:h-screen md:min-h-0 md:pb-[24px] md:pt-[30px] narrow:pl-[32px] narrow:pr-[28px]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.12),transparent_55%,rgba(114,90,201,0.12))]" />

        <a
          href="/"
          aria-label="BorrowBetter home"
          className="relative z-[1] inline-flex w-fit items-center gap-[12px] font-display text-[23px] font-extrabold tracking-[-1px] text-[#191a3c] no-underline"
        >
          <span className="grid h-[41px] w-[41px] place-items-center rounded-[13px] bg-[linear-gradient(135deg,#7456df,#a18af8)] text-[22px] font-extrabold tracking-normal text-white [box-shadow:0_8px_20px_rgba(111,83,213,0.2)] md:h-[46px] md:w-[46px] md:rounded-[15px] md:text-[25px]">
            B
          </span>
          <span>BorrowBetter</span>
        </a>

        <div className="relative z-[1] my-auto max-w-[520px] py-[80px] md:py-[35px]">
          <span className="text-[11px] font-extrabold tracking-[2px] text-[#7253d5]">
            WELCOME BACK
          </span>

          <h1 className="mt-[22px] mb-[20px] font-display text-[clamp(42px,5vw,66px)] font-extrabold leading-[1.08] tracking-[-3px] text-[#1d1b3b] md:mt-[16px] md:mb-[14px] narrow:text-[46px] narrow:tracking-[-2px]">
            Good things
            <br />
            are worth sharing.
          </h1>

          <p className="text-[16px] leading-[1.85] text-[#5f6284] md:text-[14px] md:leading-[1.7]">
            Find what you need. Share what you own.
            <br />
            Your BorrowBetter community awaits.
          </p>

          <div className="mt-[28px] flex items-center gap-[10px] text-[13px] text-[#5e568d] md:mt-[18px]">
            <span
              aria-hidden="true"
              className="grid h-[28px] w-[28px] place-items-center rounded-[9px] border border-[rgba(114,83,213,0.35)] text-[#7253d5]"
            >
              ✦
            </span>
            Borrow less. Experience more.
          </div>
        </div>

        <span className="relative z-[1] text-[12px] font-semibold text-white [text-shadow:0_1px_5px_rgba(30,24,62,0.4)]">
          Borrow less. Experience more.
        </span>
      </section>

      {/* Right login section */}
      <section className="flex min-h-dvh justify-center bg-white px-[22px] pb-[max(24px,env(safe-area-inset-bottom))] pt-[24px] md:h-screen md:min-h-0 md:items-center md:overflow-y-auto md:px-[32px] md:py-[12px] short:py-[8px] min-[1500px]:px-[8vw] tiny:px-[16px]">
        <div className="my-auto w-full max-w-[510px] md:mx-0 md:max-w-[430px]">
          <a
            href="/"
            aria-label="BorrowBetter home"
            className="relative z-[1] inline-flex w-fit items-center gap-[12px] font-display text-[21px] font-extrabold tracking-[-1px] text-[#191a3c] no-underline max-md:mb-[22px] md:hidden md:text-[23px]"
          >
            <span className="grid h-[41px] w-[41px] place-items-center rounded-[13px] bg-[linear-gradient(135deg,#7456df,#a18af8)] text-[22px] font-extrabold tracking-normal text-white [box-shadow:0_8px_20px_rgba(111,83,213,0.2)] md:h-[46px] md:w-[46px] md:rounded-[15px] md:text-[25px]">
              B
            </span>
            <span>BorrowBetter</span>
          </a>

          <div className="mb-[22px] md:mb-[12px] short:mb-[8px]">
            <span className="mb-[10px] inline-block text-[11px] font-extrabold tracking-[2px] text-[#7253d5] md:mb-[5px]">
              WELCOME BACK
            </span>

            <h2 className="m-0 font-display text-[30px] font-extrabold leading-[1.25] tracking-[-1.2px] text-[#191a3c] md:text-[28px] md:leading-[1.2] tiny:text-[27px]">
              Log in to your account
            </h2>

            <p className="mt-[8px] text-[14px] leading-[1.6] text-[#7d7e9e] md:mt-[5px] md:leading-[1.4]">
              Continue your sharing journey.
            </p>
          </div>

          {/* Google login button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="flex min-h-[46px] w-full items-center justify-center gap-[12px] rounded-[12px] border border-[#ded9ec] bg-white text-[13px] font-bold text-[#282744] [box-shadow:0_3px_12px_rgba(70,50,120,0.04)] [transition:all_0.2s_ease] hover:border-[#9275e8] hover:bg-[#faf8ff] hover:[box-shadow:0_5px_15px_rgba(100,75,180,0.08)] md:min-h-[39px]"
          >
            <span
              aria-hidden="true"
              className="bg-[conic-gradient(from_-45deg,#4285f4_0deg_90deg,#34a853_90deg_180deg,#fbbc05_180deg_245deg,#ea4335_245deg_300deg,#4285f4_300deg_360deg)] bg-clip-text font-[Arial] text-[21px] font-extrabold [-webkit-background-clip:text] [-webkit-text-fill-color:transparent]"
            >
              G
            </span>
            Continue with Google
          </button>

          <div className="my-[17px] flex items-center gap-[14px] md:my-[10px]">
            <span className="h-px flex-1 bg-[#ecebf3]" />
            <p className="m-0 text-[12px] text-[#9898b0]">
              or log in with email
            </p>
            <span className="h-px flex-1 bg-[#ecebf3]" />
          </div>

          <form
            onSubmit={handleLogin}
            className="flex flex-col gap-[17px] md:gap-[10px] short:gap-[7px]"
          >
            {/* Email */}
            <div className={fieldClass}>
              <label htmlFor="login-email" className={labelClass}>
                Email address
              </label>

              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                required
                className={inputClass}
              />
            </div>

            {/* Password */}
            <div className={fieldClass}>
              <label htmlFor="login-password" className={labelClass}>
                Password
              </label>

              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  className={`${inputClass} pr-[48px] md:pr-[42px]`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((visible) => !visible)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showPassword}
                  title={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className={eyeButtonClass}
                >
                  <EyeIcon open={!showPassword} />
                </button>
              </div>
            </div>

            {/* Success or error message */}
            {message && (
              <p
                role="status"
                className="m-0 rounded-[11px] border border-[#e9e0ff] bg-[#f5f2ff] p-[11px_13px] text-[12px] leading-[1.6] text-[#5c45a7] [overflow-wrap:anywhere]"
              >
                {message}
              </p>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="min-h-[48px] w-full rounded-[11px] border-0 bg-[linear-gradient(110deg,#7352d7,#8c6be8)] text-[13px] font-bold tracking-[0.15px] text-white [box-shadow:0_6px_16px_rgba(115,82,215,0.18)] [transition:all_0.2s_ease] enabled:hover:-translate-y-[1px] enabled:hover:bg-[linear-gradient(110deg,#6542ca,#8565df)] enabled:hover:[box-shadow:0_9px_20px_rgba(115,82,215,0.25)] disabled:cursor-wait disabled:opacity-70 md:min-h-[40px]"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          {/* Switch to signup */}
          <p className="mt-[22px] text-center text-[12px] leading-[1.8] text-[#8585a0] md:mt-[10px] md:leading-[1.5]">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={onShowSignup}
              className="border-0 bg-transparent p-0 font-bold text-[#7253d5] [font-size:inherit] hover:text-[#5035ac] hover:underline"
            >
              Sign up
            </button>
          </p>

          <p className="mx-auto mt-[20px] max-w-[390px] text-center text-[10px] leading-[1.9] text-[#aaa9bb] md:mt-[8px] md:leading-[1.5] short:mt-[6px]">
            Your account helps you manage your borrowing and lending
            activities in one place .
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;         
