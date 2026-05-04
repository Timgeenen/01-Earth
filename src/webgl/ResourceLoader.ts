import * as THREE from 'three/webgpu'

export default class ResourceLoader {
    // private loaders: Map<string, THREE.Loader>;
    public resources: Map<string, THREE.Texture>;

    constructor() {
        // this.loaders = new Map();
        this.resources = new Map();
        const textureLoader = new THREE.TextureLoader();

        const dayTexture = textureLoader.load('/day.webp')
        dayTexture.colorSpace = THREE.SRGBColorSpace
        this.resources.set("earth_day", dayTexture)

        const nightTexture = textureLoader.load('/night.webp');
        nightTexture.colorSpace = THREE.SRGBColorSpace;
        this.resources.set("earth_night", nightTexture)

        const cloudsTexture = textureLoader.load('/specularClouds.webp')
        cloudsTexture.colorSpace = THREE.SRGBColorSpace;
        this.resources.set('clouds', cloudsTexture)
    }
}