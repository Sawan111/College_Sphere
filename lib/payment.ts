
interface PaymentInitiateParams {
  amount: number
  credits: number
  userId: string
  userName: string
  userEmail: string
  userMobile: string
}

export async function initiatePayment(params: PaymentInitiateParams) {
  try {
    const response = await fetch("/api/create-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    })

    // First check if the response is OK
    if (!response.ok) {
      const statusText = response.statusText || `Error ${response.status}`
      // Create order API returned error

      try {
        // Try to parse as JSON first
        const errorData = await response.json()
        return { success: false, error: errorData.error || `Server error: ${statusText}` }
      } catch (jsonError) {
        // If JSON parsing fails, use the text
        const errorText = await response.text()
        return { success: false, error: `Server error: ${errorText || statusText}` }
      }
    }

    // If response is OK, try to parse the JSON
    try {
      const data = await response.json()
      return data
    } catch (jsonError) {
      // Failed to parse create order response
      return { success: false, error: "Invalid response from server" }
    }
  } catch (error) {
    // Error initiating payment
    return { success: false, error: error instanceof Error ? error.message : "Failed to initiate payment" }
  }
}

export async function updateUserCredits(userId: string, creditsToAdd: number) {
  try {
    const response = await fetch("/api/update-credits", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, creditsToAdd }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || `Server error: ${response.status}`)
    }

    const data = await response.json()
    
    if (!data.success) {
      throw new Error(data.error || 'Failed to update credits')
    }

    return {
      success: true,
      newCredits: data.newCredits,
      message: data.message
    }
  } catch (error) {
    // Error in updateUserCredits
    console.error('Error updating user credits:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update credits'
    }
  }
}
