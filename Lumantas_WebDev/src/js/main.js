const API_URL = "http://127.0.0.1:8000";

// js navigate through webpage (from index.html)
function goToLogin() {
  // index.html is outside the pages folder so we need pages/ first
  document.location.href = 'pages/login.html';
}

function goToSignup() {
  document.location.href = 'pages/signup.html';
}

// sends you to login if you are not logged in
function checkLogin() {
  if (!localStorage.getItem('username')) {
    alert('please login first');
    document.location.href = 'login.html';
    return false;
  }
  return true;
}

// about page shows different links when logged in
function updateAboutNav() {
  if (localStorage.getItem('username')) {
    var links = "<a href='feed.html'>Feed</a>";
    links = links + "<a href='profile.html'>Profile</a>";
    links = links + "<a href='settings.html'>Settings</a>";
    links = links + "<a href='about.html'>About</a>";
    links = links + "<a href='#' onclick='doLogout()'>Logout</a>";
    document.getElementById('nav_links').innerHTML = links;
  }
}

// ---------- login ----------

async function doLogin() {
  var user = document.getElementById('username').value;
  var pass = document.getElementById('password').value;

  try {
    var res = await axios.post(API_URL + '/login', { username: user, password: pass });
    localStorage.setItem('username', res.data.username);
    localStorage.setItem('role', res.data.role);
    document.location.href = 'feed.html';
  } catch (error) {
    if (error.response) {
      document.getElementById('error_msg').innerHTML = error.response.data.detail;
    } else {
      document.getElementById('error_msg').innerHTML = 'cant reach the server';
    }
  }
}

// ---------- signup ----------

async function doSignup() {
  var name = document.getElementById('signup_name').value;
  var email = document.getElementById('signup_email').value;
  var pass1 = document.getElementById('signup_pass').value;
  var pass2 = document.getElementById('signup_pass2').value;

  if (name == '' || email == '' || pass1 == '') {
    document.getElementById('error_msg').innerHTML = 'fill in everything pls';
    return;
  }

  if (pass1 != pass2) {
    document.getElementById('error_msg').innerHTML = 'passwords dont match';
    return;
  }

  try {
    var res = await axios.post(API_URL + '/register', { username: name, password: pass1 });
    localStorage.setItem('username', res.data.username);
    localStorage.setItem('role', res.data.role);
    alert('account made for ' + res.data.username + '!');
    document.location.href = 'feed.html';
  } catch (error) {
    if (error.response) {
      document.getElementById('error_msg').innerHTML = error.response.data.detail;
    } else {
      document.getElementById('error_msg').innerHTML = 'cant reach the server';
    }
  }
}

// ---------- logout ----------

function doLogout() {
  localStorage.clear();
  document.location.href = 'login.html';
}

// ---------- feed ----------

async function loadFeed() {
  if (!checkLogin()) return;

  var username = localStorage.getItem('username');
  var role = localStorage.getItem('role');

  try {
    var res = await axios.get(API_URL + '/posts');
    var posts = res.data;
    var html = '';

    // count backwards so the newest post is on top
    for (var i = posts.length - 1; i >= 0; i--) {
      var post = posts[i];
      // turn < into text so people cant post html or scripts
      var author = post.author.replace(/</g, '&lt;');
      var content = post.content.replace(/</g, '&lt;');

      html = html + "<div class='post'>";
      html = html + "<div id='row'>";
      var avatar = 'avatar.png';
      if (post.author == 'multi') {
        avatar = 'team2.jpg';
      } else if (post.author == 'admin') {
        avatar = 'team1.jpg';
      }
      html = html + "<img class='avatar_small' src='../assets/img/" + avatar + "' alt='avatar'>";
      html = html + "<div class='post_name'>" + author + "</div>";
      html = html + "</div>";
      html = html + "<div class='post_text'>" + content + "</div>";
      // photos for the two starter posts from the midterm
      if (post.author == 'multi' && post.content == 'winner winner chicken dinner') {
        html = html + "<img class='post_img' src='../assets/img/post1.jpg' alt='win photo'><br><br>";
      }
      if (post.author == 'bobby' && post.content == 'felt cute, might delete later') {
        html = html + "<img class='post_img' src='../assets/img/post2.jpg' alt='cute photo'><br><br>";
      }
      html = html + "<button onclick='likePost(" + post.id + ")'>Like (" + post.likes + ")</button> ";
      if (post.author == username || role == 'admin') {
        html = html + "<button onclick='deletePost(" + post.id + ")'>Delete</button>";
      }
      html = html + "</div>";
    }

    document.getElementById('feed_area').innerHTML = html;
  } catch (error) {
    alert('could not load posts, is the server running?');
  }
}

async function makePost() {
  if (!checkLogin()) return;

  var text = document.getElementById('new_post_text').value;
  var username = localStorage.getItem('username');

  if (text.trim() == '') {
    alert('type something first');
    return;
  }

  try {
    await axios.post(API_URL + '/posts', { content: text }, { headers: { 'x-user': username } });
    document.getElementById('new_post_text').value = '';
    loadFeed();
  } catch (error) {
    alert('could not post');
  }
}

async function likePost(id) {
  if (!checkLogin()) return;

  try {
    await axios.post(API_URL + '/posts/' + id + '/like');
    loadFeed();
  } catch (error) {
    alert('could not like the post');
  }
}

async function deletePost(id) {
  if (!checkLogin()) return;

  var username = localStorage.getItem('username');

  try {
    await axios.delete(API_URL + '/posts/' + id, { headers: { 'x-user': username } });
    loadFeed();
  } catch (error) {
    alert('could not delete the post');
  }
}

// ---------- profile ----------

function loadProfile() {
  if (!checkLogin()) return;

  document.getElementById('profile_name').textContent = localStorage.getItem('username');
  document.getElementById('profile_role').textContent = 'role: ' + localStorage.getItem('role');
}

// ---------- settings ----------

// save button on settings page
function saveSettings() {
  var newName = document.getElementById('set_name').value;
  var newBio = document.getElementById('set_bio').value;

  // doesnt really save, just shows a message
  document.getElementById('save_msg').innerHTML = 'saved! (name: ' + newName + ')';
  console.log('bio is now ' + newBio);
}

// changes the background color depending on the dropdown
function changeTheme() {
  var theme = document.getElementById('theme_pick').value;

  if (theme == 'light') {
    document.body.style.backgroundColor = 'powderblue';
  } else if (theme == 'dark') {
    document.body.style.backgroundColor = 'gray';
  } else {
    document.body.style.backgroundColor = 'pink';
  }
}