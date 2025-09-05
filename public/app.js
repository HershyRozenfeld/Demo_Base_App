const e = React.createElement;

function App() {
  const [token, setToken] = React.useState('');
  const [items, setItems] = React.useState([]);
  const [text, setText] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');

  const login = async () => {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (res.ok) {
      const data = await res.json();
      setToken(data.token);
      loadItems(data.token);
    }
  };

  const loadItems = async (tok = token) => {
    const res = await fetch('/api/items', {
      headers: { Authorization: 'Bearer ' + tok }
    });
    if (res.ok) {
      const data = await res.json();
      setItems(data);
    }
  };

  const addItem = async () => {
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({ text })
    });
    if (res.ok) {
      setText('');
      loadItems();
    }
  };

  const updateItem = async (id, newText) => {
    const res = await fetch(`/api/items/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({ text: newText })
    });
    if (res.ok) loadItems();
  };

  const deleteItem = async (id) => {
    const res = await fetch(`/api/items/${id}`, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + token }
    });
    if (res.ok) loadItems();
  };

  if (!token) {
    return e('div', null,
      e('h3', null, 'Login'),
      e('input', {
        value: username,
        onChange: (ev) => setUsername(ev.target.value),
        placeholder: 'user'
      }),
      e('input', {
        type: 'password',
        value: password,
        onChange: (ev) => setPassword(ev.target.value),
        placeholder: 'pass'
      }),
      e('button', { onClick: login }, 'Login')
    );
  }

  return e('div', null,
    e('h3', null, 'Items'),
    e('ul', null, items.map((item) =>
      e('li', { key: item.id },
        item.text,
        e('button', {
          onClick: () => {
            const t = prompt('New text', item.text);
            if (t) updateItem(item.id, t);
          }
        }, 'Edit'),
        e('button', { onClick: () => deleteItem(item.id) }, 'Delete')
      )
    )),
    e('input', { value: text, onChange: (ev) => setText(ev.target.value) }),
    e('button', { onClick: addItem }, 'Add'),
    e('button', {
      onClick: () => {
        setToken('');
        setItems([]);
      }
    }, 'Logout')
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(e(App));
