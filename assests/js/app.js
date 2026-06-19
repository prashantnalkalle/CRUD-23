const cl = console.log;
const inputform = document.getElementById('inputform')
const title = document.getElementById('title')
const body = document.getElementById('body')
const userId = document.getElementById('userId')
const addpost = document.getElementById('addpost')
const updatepost = document.getElementById('updatepost')
const spinner = document.getElementById('spinner')


let base_url =`https://crud-b-21-default-rtdb.asia-southeast1.firebasedatabase.app`
let postArr =[]

function snackbar(msg,icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function tooltip(){
    $(function () {
  $('[data-toggle="tooltip"]').tooltip()
    })
}

function makeApiCall(method,url,body,successcb,errcb){
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open(method,url)
    xhr.send(body?JSON.stringify(body):null)
    xhr.onload =function () {
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)
              if(method == 'GET'){
                successcb(res)
              }else if(method == 'POST'){
                body.id=res.name
                successcb(body)

              }else if(method == 'PUT' || method == 'PATCH'){
                successcb(res)
              }else{
                successcb()
              }
        }else{
            errcb(xhr.response,'error')
        }
     spinner.classList.add('d-none')

    }
}


function fetchposts(){
    let post_url =`${base_url}/posts.json`


    makeApiCall('GET',post_url,null,createposts,snackbar)
}
fetchposts()

function createposts(res){
    for (const key in res) {
       postArr.unshift({...res[key],id:key})
    }
    // postArr.reverse()
    let result =''
    postArr.forEach(ele =>{
        result +=`<div class="col-md-6 my-4" id='${ele.id}'>
					<div class="card h-100">
						<div class="card-header" data-toggle="tooltip" data-placement="top" title="${ele.title}">
							<h2>${ele.title}</h2>
						</div>
						<div class="card-body">
							<p>${ele.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<button class="btn btn-primary btn-sm " onclick='onEdit("${ele.id}")'>Edit</button>
							<button class="btn btn-danger btn-sm " onclick='onRemove("${ele.id}")'>Remove</button>

						</div>
					</div>
				</div>`
    })
    const cardcontainer = document.getElementById('cardcontainer')
    cardcontainer.innerHTML =result
    tooltip()
}

function onsubmithandl(ele){
    ele.preventDefault()

    let newpost = {
        title : title.value,
        body : body.value,
        userId : userId.value
    }

    postArr.unshift(newpost)

    let post_url = `${base_url}/posts.json`

    makeApiCall('POST',post_url,newpost,newpCreateNewCard,snackbar)
}

function newpCreateNewCard(obj){
    let div = document.createElement('div')
    div.className = `col-md-6 my-4`
    div.id = obj.id
    div.innerHTML =`<div class="card h-100">
						<div class="card-header" data-toggle="tooltip" data-placement="top" title="${obj.title}">
							<h2>${obj.title}</h2>
						</div>
						<div class="card-body">
							<p>${obj.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<button class="btn btn-primary btn-sm " onclick ='onEdit("${obj.id}")'>Edit</button>
							<button class="btn btn-danger btn-sm " onclick ='onRemove("${obj.id}")'>Remove</button>

						</div>
					</div>`
    
    const cardcontainer = document.getElementById('cardcontainer')
    cardcontainer.prepend(div)
    inputform.reset()
    snackbar(`The New Post with id ${obj.id} is Added Successfully!!`,'success')
    tooltip()
    let PUTurl = `${base_url}/posts/${obj.id}.json`
    makeApiCall('PUT',PUTurl,obj,nullfucn,snackbar)

}
function nullfucn(){

}

function onEdit(id){
    let editID = id;
    localStorage.setItem('EditId',editID)
    let EditURl = `${base_url}/posts/${editID}.json`

    makeApiCall('GET',EditURl,null,DataPatch,snackbar)
}

function DataPatch(editObj){
    title.value = editObj.title
    body.value = editObj.body
    userId.value = editObj.userId

    addpost.classList.add('d-none')
    updatepost.classList.remove('d-none')

    inputform.scrollIntoView({
        behavior :'smooth',
        block : 'start'
    })

}

function onupdatehandl(){
    let updateId = localStorage.getItem('EditId')

    let updateURl = `${base_url}/posts/${updateId}.json`
    let updateObj ={
        title : title.value,
        body : body.value,
        userId : userId.value,
        id : updateId
    }
    makeApiCall('PUT',updateURl,updateObj,updateONUI,snackbar)
}

function updateONUI(res){
    let udpteId = localStorage.getItem('EditId')

    let div = document.getElementById(udpteId)

    div.innerHTML =`<div class="card h-100">
						<div class="card-header" data-toggle="tooltip" data-placement="top" title="${res.title}">
							<h2>${res.title}</h2>
						</div>
						<div class="card-body">
							<p>${res.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<button class="btn btn-primary btn-sm " onclick ='onEdit(${res.id})'>Edit</button>
							<button class="btn btn-danger btn-sm " onclick ='onRemove(${res.id})'>Remove</button>

						</div>
					</div>`

    addpost.classList.remove('d-none')
    updatepost.classList.add('d-none')
    inputform.reset()
    tooltip()
    snackbar(`The Post with id ${udpteId} is Updated Successfully!!`,'success')
     div.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });

    div.classList.add('highlight');

    setTimeout(() => {
        div.classList.remove('highlight');
    }, 2000);

}

function onRemove(id){
    let removeId= id
    localStorage.setItem('RemoveId',removeId)
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
        }).then((result) => {
        if (result.isConfirmed){
            let removeURl = `${base_url}/posts/${removeId}.json`

            makeApiCall('DELETE',removeURl,null,RemoveformUI,snackbar)

        }
    });

}

function RemoveformUI(){
    let id = localStorage.getItem('RemoveId')

    document.getElementById(id).remove()
    snackbar(`The Post with id ${id} is Removed Successfully!!`,'success')
}

inputform.addEventListener('submit',onsubmithandl)
updatepost.addEventListener('click',onupdatehandl)