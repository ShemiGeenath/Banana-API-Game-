<!-- api.php -->
<?php
// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root'); // Change to your database username
define('DB_PASS', ''); // Change to your database password
define('DB_NAME', 'math_quest'); // Change to your database name

// Create database connection
function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }
    return $conn;
}

// Initialize database tables
function initDatabase() {
    $conn = getDBConnection();
    
    // Create users table
    $sql = "CREATE TABLE IF NOT EXISTS users (
        id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )";
    
    if (!$conn->query($sql)) {
        echo "Error creating users table: " . $conn->error;
    }
    
    // Create scores table
    $sql = "CREATE TABLE IF NOT EXISTS scores (
        id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT(6) UNSIGNED,
        score INT(11) NOT NULL,
        level INT(11) NOT NULL,
        played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )";
    
    if (!$conn->query($sql)) {
        echo "Error creating scores table: " . $conn->error;
    }
    
    $conn->close();
}

// Handle login
function handleLogin() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['success' => false, 'message' => 'Invalid request method']);
        return;
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    $username = $data['username'] ?? '';
    $password = $data['password'] ?? '';
    
    if (empty($username) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Username and password are required']);
        return;
    }
    
    $conn = getDBConnection();
    $stmt = $conn->prepare("SELECT id, username, password FROM users WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 1) {
        $user = $result->fetch_assoc();
        if (password_verify($password, $user['password'])) {
            session_start();
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            
            echo json_encode([
                'success' => true, 
                'message' => 'Login successful',
                'user' => ['id' => $user['id'], 'username' => $user['username']]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Invalid password']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'User not found']);
    }
    
    $stmt->close();
    $conn->close();
}

// Handle registration
function handleRegister() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['success' => false, 'message' => 'Invalid request method']);
        return;
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    $username = $data['username'] ?? '';
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    
    if (empty($username) || empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        return;
    }
    
    if (strlen($password) < 6) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters long']);
        return;
    }
    
    $conn = getDBConnection();
    
    // Check if username or email already exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
    $stmt->bind_param("ss", $username, $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'Username or email already exists']);
        $stmt->close();
        $conn->close();
        return;
    }
    $stmt->close();
    
    // Insert new user
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $username, $email, $hashedPassword);
    
    if ($stmt->execute()) {
        session_start();
        $_SESSION['user_id'] = $stmt->insert_id;
        $_SESSION['username'] = $username;
        
        echo json_encode([
            'success' => true, 
            'message' => 'Registration successful',
            'user' => ['id' => $stmt->insert_id, 'username' => $username]
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Registration failed']);
    }
    
    $stmt->close();
    $conn->close();
}

// Handle logout
function handleLogout() {
    session_start();
    session_destroy();
    echo json_encode(['success' => true, 'message' => 'Logged out successfully']);
}

// Save score
function saveScore() {
    session_start();
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not logged in']);
        return;
    }
    
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['success' => false, 'message' => 'Invalid request method']);
        return;
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    $score = $data['score'] ?? 0;
    $level = $data['level'] ?? 1;
    
    $conn = getDBConnection();
    $stmt = $conn->prepare("INSERT INTO scores (user_id, score, level) VALUES (?, ?, ?)");
    $stmt->bind_param("iii", $_SESSION['user_id'], $score, $level);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Score saved']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to save score']);
    }
    
    $stmt->close();
    $conn->close();
}

// Get leaderboard
function getLeaderboard() {
    $conn = getDBConnection();
    
    $sql = "SELECT u.username, MAX(s.score) as highscore, s.level, s.played_at 
            FROM scores s 
            JOIN users u ON s.user_id = u.id 
            GROUP BY u.id 
            ORDER BY highscore DESC, s.played_at DESC 
            LIMIT 10";
    
    $result = $conn->query($sql);
    $leaderboard = [];
    
    if ($result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $leaderboard[] = $row;
        }
    }
    
    echo json_encode(['success' => true, 'leaderboard' => $leaderboard]);
    $conn->close();
}

// Check if user is logged in
function checkAuth() {
    session_start();
    if (isset($_SESSION['user_id'])) {
        echo json_encode([
            'success' => true, 
            'user' => [
                'id' => $_SESSION['user_id'],
                'username' => $_SESSION['username']
            ]
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Not logged in']);
    }
}

// Initialize database on first run
initDatabase();

// Route requests
$action = $_GET['action'] ?? '';

switch($action) {
    case 'login':
        handleLogin();
        break;
    case 'register':
        handleRegister();
        break;
    case 'logout':
        handleLogout();
        break;
    case 'save_score':
        saveScore();
        break;
    case 'leaderboard':
        getLeaderboard();
        break;
    case 'check_auth':
        checkAuth();
        break;
    default:
        // Original game API code continues here...
        header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST');
        header('Access-Control-Allow-Headers: Content-Type');

        // Get the request type
        $type = isset($_GET['type']) ? $_GET['type'] : 'banana';

        // Handle different question types
        switch($type) {
            case 'banana':
                getBananaQuestion();
                break;
            case 'riddle':
                getRiddleQuestion();
                break;
            case 'puzzle':
                getPuzzleQuestion();
                break;
            default:
                getBananaQuestion();
                break;
        }
        // ... rest of your original game API code
}
?>
<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

// Get the request type
$type = isset($_GET['type']) ? $_GET['type'] : 'banana';

// Handle different question types
switch($type) {
    case 'banana':
        getBananaQuestion();
        break;
    case 'riddle':
        getRiddleQuestion();
        break;
    case 'puzzle':
        getPuzzleQuestion();
        break;
    default:
        getBananaQuestion();
        break;
}

function getBananaQuestion() {
    // Fetch from Banana API
    $bananaApiUrl = "https://marcconrad.com/uob/banana/api.php";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $bananaApiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200 && $response) {
        $apiData = json_decode($response, true);
        
        if ($apiData && isset($apiData['question']) && isset($apiData['solution'])) {
            echo json_encode([
                'success' => true,
                'question' => $apiData['question'],
                'solution' => $apiData['solution']
            ]);
            return;
        }
    }
    
    // Fallback banana question
    generateFallbackBananaQuestion();
}

function getRiddleQuestion() {
    // Try to fetch from Riddle API (using a free API)
    $riddleApiUrl = "https://api.api-ninjas.com/v1/riddles";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $riddleApiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200 && $response) {
        $apiData = json_decode($response, true);
        
        if ($apiData && isset($apiData[0]['title']) && isset($apiData[0]['question']) && isset($apiData[0]['answer'])) {
            // Convert riddle to math format
            $mathRiddle = convertRiddleToMath($apiData[0]['question'], $apiData[0]['answer']);
            
            echo json_encode([
                'success' => true,
                'question' => $mathRiddle['question'],
                'solution' => $mathRiddle['solution']
            ]);
            return;
        }
    }
    
    // Fallback riddle question
    generateFallbackRiddleQuestion();
}

function getPuzzleQuestion() {
    // Try to fetch from another riddle API
    $puzzleApiUrl = "https://api.apileague.com/retrieve-random-riddle";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $puzzleApiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200 && $response) {
        $apiData = json_decode($response, true);
        
        if ($apiData && isset($apiData['riddle']) && isset($apiData['answer'])) {
            // Convert riddle to math format
            $mathPuzzle = convertRiddleToMath($apiData['riddle'], $apiData['answer']);
            
            echo json_encode([
                'success' => true,
                'question' => $mathPuzzle['question'],
                'solution' => $mathPuzzle['solution']
            ]);
            return;
        }
    }
    
    // Fallback puzzle question
    generateFallbackPuzzleQuestion();
}

function convertRiddleToMath($riddle, $answer) {
    // Convert text riddle to a math problem
    $wordCount = str_word_count($riddle);
    $answerLength = strlen($answer);
    
    // Create a simple math problem based on the riddle characteristics
    $baseNumber = ($wordCount * 3) + $answerLength;
    $solution = $baseNumber % 10 + 1; // Ensure solution is between 1-10
    
    $question = "If a riddle has $wordCount words and the answer has $answerLength letters, and 🍌 represents a number where: ($wordCount × 3 + $answerLength) mod 10 + 1 = 🍌, what is 🍌?";
    
    return [
        'question' => $question,
        'solution' => $solution
    ];
}

function generateFallbackBananaQuestion() {
    $operations = ['+', '-', '×'];
    $operation = $operations[array_rand($operations)];
    
    $num1 = rand(1, 10);
    $num2 = rand(1, 10);
    
    switch($operation) {
        case '+':
            $question = "$num1 + 🍌 = " . ($num1 + $num2);
            $solution = $num2;
            break;
        case '-':
            $question = ($num1 + $num2) . " - 🍌 = $num1";
            $solution = $num2;
            break;
        case '×':
            $question = "$num1 × 🍌 = " . ($num1 * $num2);
            $solution = $num2;
            break;
    }
    
    echo json_encode([
        'success' => true,
        'question' => $question,
        'solution' => $solution
    ]);
}

function generateFallbackRiddleQuestion() {
    $riddles = [
        [
            'question' => "I am an odd number. Take away one letter and I become even. What number am I? (Calculate: If 🍌 is this number, what is 🍌?)",
            'solution' => 7
        ],
        [
            'question' => "What has a heart that doesn't beat? (Answer: The number of letters in the answer minus 2 = 🍌)",
            'solution' => 5
        ],
        [
            'question' => "What has keys but can't open locks? (Answer: The number of letters in 'piano' = 🍌)",
            'solution' => 5
        ]
    ];
    
    $selected = $riddles[array_rand($riddles)];
    
    echo json_encode([
        'success' => true,
        'question' => $selected['question'],
        'solution' => $selected['solution']
    ]);
}

function generateFallbackPuzzleQuestion() {
    $puzzles = [
        [
            'question' => "If 2 + 3 = 10, 7 + 2 = 63, 6 + 5 = 66, then 8 + 4 = 🍌?",
            'solution' => 96
        ],
        [
            'question' => "What comes next: 1, 1, 2, 3, 5, 8, 🍌?",
            'solution' => 13
        ],
        [
            'question' => "If 3 cats catch 3 mice in 3 minutes, how many cats are needed to catch 100 mice in 100 minutes? (Answer = 🍌)",
            'solution' => 3
        ]
    ];
    
    $selected = $puzzles[array_rand($puzzles)];
    
    echo json_encode([
        'success' => true,
        'question' => $selected['question'],
        'solution' => $selected['solution']
    ]);
}
?>