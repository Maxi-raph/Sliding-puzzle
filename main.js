const tileContain = document.querySelector('.tile-grid')
const tiles = tileContain.querySelectorAll('.tile')
const timerDisplay = document.querySelector(".timer-count");
const startBtn = document.querySelector('.btn')
const endScreen = document.querySelector('.end-screen')

let solvedArr = [
     [1, 2, 3, 4],
   [5, 6, 7, 8],
   [9, 10, 11, 12],
   [13, 14, 15, 0]
]
let chunk = []
let unchunk = []
let unsolvedArr = []
let lastClicked = null
let testTile = 0
let swapDone = false
let timeLeft = 5 * 60;
let gameStart = false
let countdown = null

tiles.forEach(tile =>{
   let id = parseInt(tile.dataset.id) 
   unsolvedArr.push(id)
  tile.addEventListener('click',(e)=>{
    if(!gameStart)return
    if (lastClicked) {
      lastClicked.classList.remove('clicked')
    }
    tile.classList.add('clicked')
    lastClicked = e.target
    testTile = parseInt(e.target.dataset.id)
      swapTiles(testTile)
      if (swapDone == true) {
        updateBoard()
      }
      checkWin()
  })
})


startBtn.addEventListener ('click',()=>{
  gameStart = true
  endScreen.style.display = 'none'
  lastClicked = null
  testTile = 0
  swapDone = false
  timeLeft = 5 * 60
  chunk = []
  tiles.forEach(t => t.classList.remove('clicked'));
  tileContain.style.pointerEvents = "auto"; 
  unsolvedArr = shuffleArray(unsolvedArr)
  chunkArr(unsolvedArr,4)
  unsolvedArr.forEach(id => {
  let tile = tileContain.querySelector(`[data-id="${id}"]`)
  tileContain.appendChild(tile)
})
clearInterval(countdown);
countdown = setInterval(runTimer, 1000);
})


/* Functions for logic */
// I chunked the array into groups of four here
function chunkArr(array,size) {
  chunk = []
  for (let i = 0; i<array.length; i+=size) {
    chunk.push(array.slice(i,i+size))
  }
}

function shuffleArray(array) {
  let arr = [...array];
  do {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } while (!isSolvable(arr));
  return arr;
}

function isSolvable(arr) {
  let inversions = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] && arr[j] && arr[i] > arr[j]) inversions++;
    }
  }
  const emptyRow = Math.floor(arr.indexOf(0) / 4);
  if (4 % 2 === 1) return inversions % 2 === 0;
  else return (inversions + emptyRow) % 2 === 1;
}


// Here i unchunked the array to get it ready for re-appending
function unchunkArr(array) {
   unchunk = []
   array.forEach(arr=>{
     unchunk.push(...arr)
   })
}
//I swapped the tiles here
function swapTiles(tile) {
  let empty = 0
  let row = chunk.findIndex(a => a.includes(tile))
let col = chunk[row].indexOf(tile)
chunk[row].forEach((r, i) => {
  if (swapDone) {
    return;
  }
  if (r == empty) {
    if (chunk[row][i - 1] == tile) {
      [chunk[row][i - 1], chunk[row][i]] = [chunk[row][i], chunk[row][i - 1]]
      swapDone = true
    } else if (chunk[row][i + 1] == tile) { 
      [chunk[row][i], chunk[row][i + 1]] = [chunk[row][i + 1], chunk[row][i]]
      swapDone = true
    }
  }
})
if (!swapDone) {
  chunk.forEach((a, i) => {
    if (swapDone) {
      return
    }
    if (a[col] == empty) {
      if (i > 0 && chunk[i - 1][col] == tile) {
        [chunk[i - 1][col], a[col]] = [a[col], chunk[i - 1][col]]
         swapDone = true
      } else if (i < chunk.length - 1 && chunk[i + 1][col] == tile) {
        [a[col], chunk[i + 1][col]] = [chunk[i + 1][col], a[col]]
        swapDone = true
      }
    }
  })
}
}
//I re-appended the swapped tile to the Dom
function updateBoard() {
  unchunkArr(chunk)
  unchunk.forEach(id => {
    let tile = tileContain.querySelector(`[data-id="${id}"]`)
    tileContain.appendChild(tile)
  })
  swapDone = false
}
//I checked for win here
function checkWin() {
   let win = solvedArr.every((row,r) => {
  return row.every((tile,c) =>{
    return tile === chunk[r][c]
  })
})
if (win) {
  endScreen.style.display = 'flex'
  endScreen.textContent = 'You win!!!'
  gameStart = false
  tileContain.style.pointerEvents = "none";
}
return win
}
// I added a timer countdown 
// I  formatted the time into MM:SS
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function runTimer() {
  if (!gameStart) return;
  timeLeft--;
  timerDisplay.textContent = formatTime(timeLeft);
  
  if (timeLeft <= 0) {
    clearInterval(countdown);
    timerDisplay.textContent = "00:00";
    gameStart = false;
    endScreen.style.display = 'flex';
    endScreen.textContent = 'Game Over';
    tileContain.style.pointerEvents = "none"; 
  }
}