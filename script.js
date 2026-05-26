const profileDiv=document.getElementById("profile");
const reposDiv=document.getElementById("repos");
const errorDiv=document.getElementById("error");
const loadingDiv=document.getElementById("loading");

async function searchUser(){

  const username=document
    .getElementById("username")
    .value
    .trim();

  profileDiv.innerHTML= "";
  reposDiv.innerHTML="";
  errorDiv.innerHTML= "";

  if(username === ""){
    errorDiv.innerHTML ="Please enter a GitHub username";
    return;
  }

  try{

    loadingDiv.innerHTML="Loading...";

    const userResponse=await fetch(
      `https://api.github.com/users/${username}`
    );

    if(userResponse.status === 404){
      throw new Error("User not found");
    }

    if(!userResponse.ok){
      throw new Error("GitHub API error");
    }

    const userData=await userResponse.json();

    const repoResponse= await fetch(
      `https://api.github.com/users/${username}/repos`
    );

    if(!repoResponse.ok){
      throw new Error("Failed to fetch repositories");
    }

    const repos = await repoResponse.json();

    loadingDiv.innerHTML= "";

    displayProfile(userData);
    displayRepos(repos);

  }
  catch(error){

    loadingDiv.innerHTML= "";
    errorDiv.innerHTML=error.message;

  }
}

function displayProfile(user){

  profileDiv.innerHTML = `
    <div class="card">

      <div class="profile-header">

        <img src="${user.avatar_url}"alt="Avatar">

        <div>
          <h2>${user.name ||user.login}</h2>

          <p>
            <strong>Username:</strong>
            ${user.login}
          </p>

          <p>
            <strong>Followers:</strong>
            ${user.followers}
          </p>

          <p>
            <strong>Following:</strong>
            ${user.following}
          </p>

          <p>
            <strong>Public Repositories:</strong>
            ${user.public_repos}
          </p>

          <p>
            <strong>Profile: </strong>
            <a href="${user.html_url}" target="_blank">
              View GitHub
            </a>
          </p>

        </div>

      </div>

    </div>
  `;
}

function displayRepos(repos){

  if(repos.length=== 0){

    reposDiv.innerHTML = `
      <div class="card">
        <h3>No repositories found.</h3>
      </div>
    `;

    return;
  }

  let repoHTML = `
    <div class="card">
      <h2>Repositories</h2>
  `;

  let topRepo = repos.reduce((prev,current)=>{

    return (
      prev.stargazers_count>
      current.stargazers_count
    )
    ?prev
    :current;

  }, repos[0]);

  const languages = {};

  repos.forEach(repo => {

    if(repo.language){

      languages[repo.language] =
        (languages[repo.language]||0) + 1;

    }

  });

  let mostUsed="N/A";

  if(Object.keys(languages).length> 0){

    mostUsed = Object.keys(languages).reduce((a, b) =>

    languages[a]>languages[b]

    ?a
    :b
);

  }

  repoHTML += `
    <p>
      <strong>Top Repository:</strong>
      ${topRepo.name}
    </p>

    <p>
      <strong>Most Used Language:</strong>
      ${mostUsed}
    </p>

    <hr>
  `;

  repos.forEach(repo => {

    repoHTML += `
      <div class="repo">

        <h3>${repo.name}</h3>

        <p>
           ${repo.stargazers_count}
        </p>

        <p>
          Language:
          ${repo.language ||"N/A"}
        </p>

        <a href="${repo.html_url}" target="_blank">
          Open Repository
        </a>

      </div>
    `;

  });

  repoHTML += "</div>";

  reposDiv.innerHTML = repoHTML;
}