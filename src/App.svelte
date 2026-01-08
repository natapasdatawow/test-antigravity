<script lang="ts">
  import LoginButton from './components/LoginButton.svelte';
  import TransactionForm from './components/TransactionForm.svelte';
  import { isAuthenticated } from './stores/auth.store';
</script>

<main class="container">
  {#if $isAuthenticated}
    <div class="app-content">
      <TransactionForm />
      <!-- We will add logout button here for now for testing purposes within the form or a header -->
      <div class="auth-controls">
         <LoginButton /> 
      </div>
    </div>
  {:else}
    <div class="login-screen">
      <h1>Money Tracker</h1>
      <p class="subtitle">Offline-First PWA synced with Google Sheets</p>
      <LoginButton />
    </div>
  {/if}
</main>

<style>
  :global(body) {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  }

  .container {
    max-width: 800px;
    margin: 0 auto;
    padding: 2rem;
    text-align: center;
  }

  .login-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 80vh;
  }

  h1 {
    font-size: 3rem;
    margin-bottom: 0.5rem;
  }

  .subtitle {
    color: #666;
    margin-bottom: 2rem;
  }

  .app-content {
    text-align: left;
  }
  
  .auth-controls {
    margin-top: 2rem;
    border-top: 1px solid #eee;
    padding-top: 1rem;
  }
</style>
