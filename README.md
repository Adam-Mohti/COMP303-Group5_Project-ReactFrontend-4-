# COMP303-Group5_Project



This repository contains the source code for our Microservices-based application.



Each microservice is maintained as an independent project within this repository. Developers are expected to follow the directory structure and setup instructions below to ensure consistency and avoid integration issues.



--------------------------------------



## 1. Project Structure



The repository must follow this exact directory structure:



COMP303-Group5_Project/

│

├── .gitignore

├── README.md

│

├── EurekaServer/

│   ├── src/

│   ├── pom.xml

│   |── ...

|

├── Microservice1/

│   ├── src/

│   ├── pom.xml

│   |── ...

│

├── Microservice2/

│   ├── src/

│   ├── pom.xml

│   |── ...

│

|── Microservice3/

   ├── public/
   
   ├── src/
   
   ├── package.json
   
   ├── package-lock.json
   
   |── ...



### Microservice Assignments



|Directory-----------|Project-------------------------------|Technology----------|IDE------------------|

|EurekaServer/------|Netfilx Eureka Discovery Server-----|Java Spring Boot----|Eclipse IDE----------|

|Microservice1/-----|Online Marketplace Management---|Java Spring Boot----|Eclipse IDE-----------|

|Microservice2/-----|Rest API Gateway---------------------|Java Spring Boot----|Eclipse IDE-----------|

|Microservice3/-----|React Application---------------------|React + Vite---------|Visual Studio Code--|





### Project Responsibilities


**EurekaServer - Service Discovery**

- Implements the Netflix Eureka Discovery Server.

- Acts as the service registry for the application.

- Allows registered services to discover and communicate with one another.

- Supports service discovery for the API Gateway and backend application.



**Microservice 1 – Spring Boot**

- Implements the Online Marketplace Management functionality.

- Uses Java Spring Boot.

- Contains its own user interface.

- Provides backend functionality and REST API endpoints.

- Registers with EurekaServer for service discovery.

- Receives API requests forwarded by Microservice 2.




**Microservice 2 – REST API Gateway**

- Acts as the central API entry point for frontend applications.

- Uses Java Spring Boot.

- Receives HTTP requests from both Microservice 1's UI and Microservice 3's React frontend.

- Routes incoming API requests to the appropriate endpoints in Microservice 1.

- Uses service discovery through EurekaServer where appropriate.

- Prevents the frontends from needing to communicate directly with the backend application.




**Microservice 3 – React Frontend**

- Implements the React-based user interface.

- Uses React and Vite.

- Sends HTTP requests to Microservice 2 (REST API Gateway).

- Does not communicate directly with Microservice 1's backend endpoints.





--------------------------------------





## 2. General Repository Rules



All developers must follow these rules:



1. Clone the existing GitHub repository before starting development.

2. Do not initialize another Git repository using "git init".

3. Do not create another ".git" directory inside your assigned microservice.

4. Create your project directly inside your assigned directory.

5. Do not create unnecessary nested project folders.

6. Do not rename or modify the root directories.

7. Do not modify another developer's microservice without prior coordination.

8. Keep the existing root ".gitignore" file.

9. Do not commit generated files, dependencies, or personal environment configurations.

10. Commit and push only your assigned project's changes unless otherwise agreed.






--------------------------------------







# 3. Development Setup Instructions



## A. Microservice 1 – Spring Boot (Eclipse IDE)



**Assigned directory: "Microservice1/"**



### Step 1: Clone the repository



Clone the existing repository using Eclipse:

1. Open Eclipse IDE.

2. Navigate to "File > Import".

3. Select "Git > Projects from Git".

4. Choose "Clone URI".

5. Enter the GitHub repository URL.

6. Select the "main" branch.

7. Choose your local destination directory.

8. Finish cloning.





### Step 2: Create the Spring Boot project

1. Open Spring Tools or the Spring Initializr integration available in Eclipse.

2. Create a new Spring Boot project.

3. Set the project name to 'Microservice1'.

4. Choose the appropriate Java version and project dependencies.

5. Set the project location to the 'Microservice1' directory inside the cloned repository.


**Required project location:**

COMP303-Group5_Project/Microservice1/


IMPORTANT:

- Do not use the default Eclipse workspace location.

- Do not create the project outside the cloned repository.

- Do not create an additional "Microservice1" folder inside the existing "Microservice1" directory.





### Step 3: Verify the project structure



Your project should look similar to:



COMP303-Group5_Project/

│

└── Microservice1/

   ├── src/
   
   │   ├── main/
   
   │   |── test/
   
   ├── pom.xml
   
   |── ...




--------------------------------------





## B. Microservice 2 – REST API Gateway (Eclipse IDE)



**Assigned directory: "   Microservice2/"**





### Step 1: Clone the repository



Follow the same cloning instructions provided for Microservice 1.



If you have already cloned the repository, do not clone it again into another directory unless necessary.



### Step 2: Create the Spring Boot project

1. Open Eclipse IDE.

2. Create a new Spring Boot project.

3. Set the project name to "   Microservice2".

4. Select the appropriate dependencies for the API Gateway implementation.

5. Set the project location to the "   Microservice2" directory inside the cloned repository.



**Required project location:**





COMP303-Group5_Project/   Microservice2/





### Step 3: Verify the project structure

COMP303-Group5_Project/

│

|── Microservice2/

   ├── src/
   
   │   ├── main/
   
   │   |── test/
   
   ├── pom.xml
   
   |── ...





IMPORTANT:

- This project is the REST API Gateway.

- It must remain separate from Microservice 1.

- Do not place its source code inside the "Microservice1" directory.

- Do not create another Git repository.



--------------------------------------



## C. Microservice 3 – React Frontend (Visual Studio Code)



**Assigned directory: "Microservice3/"**



### Step 1: Clone the repository

1. Open Visual Studio Code.

2. Press "Ctrl + Shift + P".

3. Search for "Git: Clone".

4. Paste the GitHub repository URL.

5. Select a local destination.

6. Open the cloned "COMP303-Group5_Project" folder in VS Code.



Alternatively, use the terminal:

git clone https://github.com/e-trilles-gh/COMP303-Group5_Project.git





### Step 2: Verify your working directory

Open the VS Code integrated terminal.



Make sure you are inside the root repository directory:

COMP303-Group5_Project/





### Step 3: Create the React project

Execute:

npm create vite@latest Microservice3 -- --template react



This creates the React application directly inside the "Microservice3" directory.



IMPORTANT:

- Run this command from the root "COMP303-Group5_Project" directory.

- Do not execute it from inside another "Microservice3" directory.

- Do not create a separate Git repository for the frontend.



### Step 4: Install dependencies

Navigate into the project:

cd Microservice3




Install the dependencies:

npm install




Start the development server:

npm run dev





### Step 5: Verify the project structure

COMP303-Group5_Project/

│

|── Microservice3/

   ├── public/
   
   ├── src/
   
   ├── package.json
   
   ├── package-lock.json
   
   ├── index.html
   
   |── vite.config.js





IMPORTANT:

- Do not upload "node\_modules/".

- Do not upload the generated "dist/" folder.

- Always include "package.json" and "package-lock.json" in your commits.



--------------------------------------



# 4. Git Workflow

All developers must follow the same Git workflow to avoid conflicts and maintain a consistent repository.

### Step 1: Get the latest changes

Before starting development, update your local `main` branch:

git switch main
git pull origin main



If you have uncommitted changes, commit or stash them before switching branches.

### Step 2: Switch to your assigned development branch

Each developer must work on their assigned branch.

|Project-----------------| Branch-------------------|

|EurekaServer----------|`feature/eureka-server` 	|

|Microservice 1--------|`feature/microservice1` 	|

|Microservice 2--------|`feature/microservice2` 	|

|Microservice 3--------|`feature/microservice3` 	|


If you are creating your branch for the first time:

git switch -c feature/microservice1


Replace the branch name with your assigned branch.

If the branch already exists locally:

git switch feature/microservice1


If the branch exists on GitHub but not on your computer:

git switch --track origin/feature/microservice1


### Step 3: Stage your changes

Only stage the files belonging to your assigned project.

For example:

**EurekaServer:**

git add EurekaServer/


**Microservice 1:**

git add Microservice1/


**Microservice 2:**

git add Microservice2/


**Microservice 3:**

git add Microservice3/



### Step 4: Commit your changes

Use descriptive commit messages.

git commit -m "Implement initial Microservice 1 functionality"



### Step 5: Push your branch

git push -u origin feature/microservice1



Replace the branch name with your assigned branch.

For subsequent pushes, you can simply use:

git push



### Step 6: Create a Pull Request

1. Open the GitHub repository.
2. Navigate to the Pull Requests tab.
3. Select New Pull Request.
4. Choose your development branch as the source.
5. Choose `main` as the destination.
6. Review the changes and create the Pull Request.
7. Wait for review and approval before merging.



### Step 7: Update your development branch

When changes from other developers have been merged into `main`, update your feature branch:

git switch main
git pull origin main

git switch feature/microservice1
git merge main



Resolve any merge conflicts before continuing development.

**Important:** Do not push directly to `main`. All project changes should be submitted through Pull Requests unless the team explicitly agrees otherwise.



--------------------------------------



# 5. Files That Must Not Be Committed



The root ".gitignore" handles files that should not be uploaded.



Examples:



**Java / Maven**

- "target/"

- "*.class"



**React / Node.js**

- "node\_modules/"

- "dist/"

- "npm-debug.log\*"



**Environment and sensitive files**

- ".env"

- ".env.local"

- Other files containing passwords, API keys, or credentials.



Do not remove or modify the root ".gitignore" without discussing it with the team.



--------------------------------------



# 6. Final Reminders



Before pushing your changes, verify the following:



- Your project is inside the correct root directory.

- Your project folder name matches its assigned microservice.

- You did not accidentally create duplicate nested folders.

- You did not create another ".git" directory.

- You did not commit generated dependencies or build files.

- You are pushing to your assigned branch.



**REMEMBER:**



ONE GitHub repository.  

THREE independent projects.  

THREE assigned development directories.  

ONE ".git" folder at the root.



Keep the repository structure consistent throughout development.

