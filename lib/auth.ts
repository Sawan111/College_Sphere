import type { User, Category, IndianState, Gender } from "./types";

export async function signUp(
  name: string,
  email: string,
  mobile: string,
  gender: Gender,
  category: Category,
  homeState: IndianState
) {
  try {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        mobile,
        gender,
        category,
        homeState,
      }),
    });

    const result = await response.json();

    if (result.success && result.user) {
      localStorage.setItem("jee_predictor_user", JSON.stringify(result.user));
    }

    return result;
  } catch (error) {
    return { success: false, error };
  }
}

export async function signIn(email: string, mobile: string) {
  try {
    const response = await fetch("/api/auth/signin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, mobile }),
    });

    const result = await response.json();

    if (result.success && result.user) {
      if (typeof window !== "undefined") {
        localStorage.setItem("jee_predictor_user", JSON.stringify(result.user));
      }
    }

    return result;
  } catch (error) {
    return { success: false, error };
  }
}

export async function signOut() {
  try {
    // Remove the user from local storage
    localStorage.removeItem("jee_predictor_user");
    return { success: true };
  } catch (error) {
    // Error during sign out
    return { success: false, error };
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    // Get the user from local storage
    const userJson =
      typeof window !== "undefined"
        ? localStorage.getItem("jee_predictor_user")
        : null;

    if (!userJson) return null;

    const user = JSON.parse(userJson) as User;

    return user;
  } catch (error) {
    // Error getting current user
    return null;
  }
}
