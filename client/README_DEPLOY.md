# Client Deployment Notes

Your static client uses a hardcoded API base in `simple-index.html`:

```
const API_BASE = 'http://localhost:5000/api';
```

After deploying the API on Render, update this to your API URL, e.g.:

```
const API_BASE = 'https://smart-delivery-api.onrender.com/api';
```

Alternatively, you can inject a global in the HTML before the app script:

```
<script>
  window.API_BASE = 'https://smart-delivery-api.onrender.com/api';
</script>
```

And in the script, prefer `window.API_BASE || 'http://localhost:5000/api'`.
