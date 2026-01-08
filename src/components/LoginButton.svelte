<script lang="ts">
  import { authStore } from '../stores/auth.store';
  import { onMount } from 'svelte';

  onMount(() => {
    authStore.init();
  });

  function handleLogin() {
    authStore.signIn();
  }

  function handleLogout() {
    authStore.signOut();
  }
</script>

<div class="auth-debug">
  {#if $authStore.isAuthenticated}
    <div class="success">
      <p>✅ Authenticated!</p>
      <p>Token: {$authStore.token?.slice(0, 10)}...</p>
      <button on:click={handleLogout}>Sign Out</button>
    </div>
  {:else}
    <div class="login">
      <p>Not Authenticated</p>
      {#if $authStore.error}
        <p class="error">Error: {$authStore.error}</p>
      {/if}
      <button on:click={handleLogin} disabled={!$authStore.isInitialized}>
        {#if $authStore.isInitialized}
          Connect to Google Drive
        {:else}
          Loading GIS...
        {/if}
      </button>
    </div>
  {/if}
</div>

<style>
  .auth-debug {
    padding: 20px;
    border: 1px solid #ccc;
    border-radius: 8px;
    margin: 20px;
    max-width: 400px;
  }
  .success {
    color: green;
  }
  .error {
    color: red;
  }
  button {
    margin-top: 10px;
    padding: 8px 16px;
    cursor: pointer;
  }
</style>
