import { SignedIn, SignedOut, SignInButton, UserButton, useUser } from '@clerk/clerk-react'
import { useState } from 'react'

function PaymentForm() {
  const { user } = useUser()
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handlePayment = async () => {
    if (!amount || isNaN(Number(amount))) {
      setMessage('Please enter a valid amount')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      // Call your Railway backend
      const res = await fetch('https://paypilot-backend1-production.up.railway.app/api/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          email: user?.primaryEmailAddress?.emailAddress,
          userId: user?.id
        })
      })

      const data = await res.json()
      
      if (data.success) {
        setMessage(`Payment initiated! Transaction ID: ${data.transactionId}`)
      } else {
        setMessage('Payment failed: ' + data.error)
      }
    } catch (error: unknown) {
      const messageText =
        error instanceof Error ? error.message : 'An unexpected error occurred'
      setMessage('Error: ' + messageText)
    }

    setLoading(false)
  }

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <h2>Make a Payment</h2>
      <p>Welcome, {user?.firstName || 'User'}</p>
      
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Enter amount (e.g. 100)"
        style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
      />
      
      <button 
        onClick={handlePayment}
        disabled={loading}
        style={{ 
          width: '100%', 
          padding: '10px', 
          background: loading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? 'Processing...' : 'Pay Now'}
      </button>

      {message && (
        <p style={{ marginTop: '10px', padding: '10px', background: '#f0f0f0' }}>
          {message}
        </p>
      )}
    </div>
  )
}

function App() {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px' }}>
      <h1>PayPilot - Fintech Demo</h1>
      
      <SignedOut>
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <p>Please sign in to make payments</p>
          <SignInButton />
        </div>
      </SignedOut>
      
      <SignedIn>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <span>Your Account</span>
          <UserButton />
        </div>
        <PaymentForm />
      </SignedIn>
    </div>
  )
}

export default App