import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js";

const scene = new THREE.Scene();

const renderer = new THREE.WebGLRenderer({
    antialias:true
});

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.shadowMap.enabled = true;

document.body.appendChild(
    renderer.domElement
);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth/window.innerHeight,
    0.1,
    5000
);

camera.position.set(0,5,12);

/* ---------- LIGHTS ---------- */

const sun = new THREE.DirectionalLight(
    0xffffff,
    2
);

sun.position.set(50,100,50);

sun.castShadow = true;

scene.add(sun);

scene.add(
    new THREE.AmbientLight(
        0xffffff,
        0.8
    )
);

/* ---------- GROUND ---------- */

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(
        5000,
        5000
    ),
    new THREE.MeshStandardMaterial({
        color:0x2f8f2f
    })
);

ground.rotation.x = -Math.PI/2;

scene.add(ground);

/* ---------- ROAD ---------- */

const roadSegments=[];

for(let i=0;i<40;i++){

    const road = new THREE.Mesh(
        new THREE.BoxGeometry(
            12,
            0.1,
            60
        ),
        new THREE.MeshStandardMaterial({
            color:0x303030
        })
    );

    road.position.z = -i*60;

    scene.add(road);

    roadSegments.push(road);
}

/* ---------- LAMBORGHINI ---------- */

function createLambo(){

    const group = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(
            2.3,
            0.7,
            4.8
        ),
        new THREE.MeshStandardMaterial({
            color:0xff9900
        })
    );

    group.add(body);

    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(
            1.5,
            0.7,
            2
        ),
        new THREE.MeshStandardMaterial({
            color:0x111111
        })
    );

    cabin.position.y=0.7;

    group.add(cabin);

    return group;
}

/* ---------- THAR ---------- */

function createThar(){

    const group = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(
            2.5,
            1.4,
            4.5
        ),
        new THREE.MeshStandardMaterial({
            color:0x0066ff
        })
    );

    group.add(body);

    return group;
}

const lambo = createLambo();
const thar = createThar();

scene.add(lambo);

let activeCar = lambo;

/* ---------- PHYSICS ---------- */

const carPhysics = {

    speed:0,

    acceleration:0,

    maxSpeed:220,

    engineForce:0.03,

    brakeForce:0.06,

    drag:0.002
};

const keys={};

window.addEventListener("keydown",e=>{
    keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup",e=>{
    keys[e.key.toLowerCase()] = false;
});
/***********************
TREES
************************/

const trees = [];

function createTree(x,z){

    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2,0.3,2),
        new THREE.MeshStandardMaterial({
            color:0x5c4033
        })
    );

    trunk.position.y = 1;

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.5,4,8),
        new THREE.MeshStandardMaterial({
            color:0x0a8f08
        })
    );

    leaves.position.y = 4;

    tree.add(trunk);
    tree.add(leaves);

    tree.position.set(x,0,z);

    scene.add(tree);

    trees.push(tree);
}

for(let i=0;i<250;i++){

    createTree(
        -25 - Math.random()*25,
        -i*35
    );

    createTree(
        25 + Math.random()*25,
        -i*35
    );
}

/***********************
MOUNTAINS
************************/

const mountains=[];

for(let i=0;i<120;i++){

    const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(
            20 + Math.random()*30,
            40 + Math.random()*50,
            6
        ),
        new THREE.MeshStandardMaterial({
            color:0x777777
        })
    );

    mountain.position.set(
        Math.random()>0.5 ? 100 : -100,
        mountain.geometry.parameters.height/2,
        -i*100
    );

    scene.add(mountain);

    mountains.push(mountain);
}

/***********************
CAMERAS
************************/

let cameraMode = 0;

const cameraNames = [
    "Chase",
    "Driver",
    "Top",
    "Side"
];

document.getElementById(
    "cameraBtn"
).onclick = ()=>{

    cameraMode++;

    if(cameraMode>3)
        cameraMode=0;

    document.getElementById(
        "cameraText"
    ).innerText =
    cameraNames[cameraMode];
};

/***********************
CAR SWITCH
************************/

document.getElementById(
    "carBtn"
).onclick = ()=>{

    scene.remove(activeCar);

    if(activeCar===lambo){

        activeCar=thar;

        carPhysics.maxSpeed=160;
        carPhysics.engineForce=0.02;

        document.getElementById(
            "carText"
        ).innerText="Thar";

    }else{

        activeCar=lambo;

        carPhysics.maxSpeed=220;
        carPhysics.engineForce=0.03;

        document.getElementById(
            "carText"
        ).innerText="Lamborghini";
    }

    activeCar.position.set(0,1,0);

    scene.add(activeCar);
};

/***********************
SPEEDOMETER
************************/

const speedCanvas =
document.getElementById(
    "speedometer"
);

const ctx =
speedCanvas.getContext("2d");

function drawSpeedometer(speed){

    const w = 250;
    const h = 250;

    ctx.clearRect(0,0,w,h);

    ctx.beginPath();
    ctx.arc(
        125,
        125,
        100,
        0,
        Math.PI*2
    );

    ctx.fillStyle="rgba(0,0,0,0.5)";
    ctx.fill();

    ctx.strokeStyle="white";
    ctx.lineWidth=4;
    ctx.stroke();

    for(let i=0;i<=22;i++){

        const angle =
        (-135 + i*12)
        *Math.PI/180;

        const x1 =
        125 + Math.cos(angle)*80;

        const y1 =
        125 + Math.sin(angle)*80;

        const x2 =
        125 + Math.cos(angle)*95;

        const y2 =
        125 + Math.sin(angle)*95;

        ctx.beginPath();

        ctx.moveTo(x1,y1);
        ctx.lineTo(x2,y2);

        ctx.strokeStyle="white";
        ctx.stroke();
    }

    const needleAngle =
    (
        -135 +
        (speed/carPhysics.maxSpeed)
        *270
    )*Math.PI/180;

    ctx.beginPath();

    ctx.moveTo(125,125);

    ctx.lineTo(
        125 + Math.cos(needleAngle)*75,
        125 + Math.sin(needleAngle)*75
    );

    ctx.lineWidth=5;
    ctx.strokeStyle="red";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(
        125,
        125,
        8,
        0,
        Math.PI*2
    );

    ctx.fillStyle="white";
    ctx.fill();
}

/***********************
DAY NIGHT
************************/

let dayTimer = 0;

function updateDayNight(){

    dayTimer += 0.001;

    const intensity =
    (Math.sin(dayTimer)+1)/2;

    sun.intensity =
    0.2 + intensity*2;

    renderer.setClearColor(
        new THREE.Color(
            0.05 + intensity*0.4,
            0.1 + intensity*0.5,
            0.2 + intensity*0.7
        )
    );
}

/***********************
DISTANCE
************************/

let distanceTravelled = 0;

/***********************
ANIMATION LOOP
************************/

function animate(){

    requestAnimationFrame(
        animate
    );

    if(keys["w"]){

        carPhysics.acceleration +=
        carPhysics.engineForce;
    }

    if(keys["s"]){

        carPhysics.acceleration -=
        carPhysics.brakeForce;
    }

    carPhysics.speed +=
    carPhysics.acceleration;

    carPhysics.acceleration *=
    0.92;

    carPhysics.speed *=
    (1-carPhysics.drag);

    if(carPhysics.speed<0)
        carPhysics.speed=0;

    if(
        carPhysics.speed >
        carPhysics.maxSpeed
    ){
        carPhysics.speed =
        carPhysics.maxSpeed;
    }

    const moveSpeed =
    carPhysics.speed*0.02;

    if(keys["a"]){

        activeCar.position.x -=
        0.15 + moveSpeed*0.01;
    }

    if(keys["d"]){

        activeCar.position.x +=
        0.15 + moveSpeed*0.01;
    }

    activeCar.position.z -=
    moveSpeed;

    distanceTravelled +=
    moveSpeed;

    document.getElementById(
        "speedText"
    ).innerText =
    Math.round(
        carPhysics.speed
    );

    document.getElementById(
        "distanceText"
    ).innerText =
    Math.round(
        distanceTravelled
    );

    drawSpeedometer(
        carPhysics.speed
    );

    for(const road of roadSegments){

        if(
            road.position.z -
            activeCar.position.z
            > 120
        ){
            road.position.z -=
            2400;
        }
    }

    for(const tree of trees){

        if(
            tree.position.z -
            activeCar.position.z
            > 100
        ){
            tree.position.z -=
            8000;
        }
    }

    switch(cameraMode){

        case 0:

            camera.position.lerp(
                new THREE.Vector3(
                    activeCar.position.x,
                    5,
                    activeCar.position.z+12
                ),
                0.08
            );

            camera.lookAt(
                activeCar.position
            );

            break;

        case 1:

            camera.position.lerp(
                new THREE.Vector3(
                    activeCar.position.x,
                    2,
                    activeCar.position.z+2
                ),
                0.08
            );

            camera.lookAt(
                activeCar.position.x,
                2,
                activeCar.position.z-50
            );

            break;

        case 2:

            camera.position.lerp(
                new THREE.Vector3(
                    activeCar.position.x,
                    60,
                    activeCar.position.z
                ),
                0.08
            );

            camera.lookAt(
                activeCar.position
            );

            break;

        case 3:

            camera.position.lerp(
                new THREE.Vector3(
                    activeCar.position.x+12,
                    4,
                    activeCar.position.z
                ),
                0.08
            );

            camera.lookAt(
                activeCar.position
            );

            break;
    }

    updateDayNight();

    renderer.render(
        scene,
        camera
    );
}

animate();

/***********************
RESIZE
************************/

window.addEventListener(
    "resize",
    ()=>{

        camera.aspect =
        window.innerWidth/
        window.innerHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );
    }
);